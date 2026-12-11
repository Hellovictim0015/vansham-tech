import bcrypt from "bcryptjs";
import { exec, query } from "@/lib/server/db";
import { protectWith, json, readJson } from "@/lib/server/http";
import { ensureDocumentSchema } from "@/lib/server/schema";
import { resolveTree, treePeople } from "@/lib/server/tree-access";
import { VISIBILITIES, type Visibility } from "@/lib/server/documents";
import { deleteStoredDocument } from "@/lib/server/storage";

type P = { id: string };

/** Only the uploader may change or delete a document — not the tree owner, not any future admin. */
async function loadMine(idStr: string, uid: number) {
  await ensureDocumentSchema();
  const rows = await query("SELECT * FROM documents WHERE id = ?", [Number(idStr)]);
  const doc = rows[0];
  return doc && doc.user_id === uid ? doc : null;
}

export const DELETE = protectWith<P>(async (_req, user, { id }) => {
  const doc = await loadMine(id, user.userId as number);
  if (!doc) return json({ message: "Document not found" }, 404);
  await exec("DELETE FROM document_access WHERE document_id = ?", [doc.id]);
  await exec("DELETE FROM documents WHERE id = ?", [doc.id]);
  await deleteStoredDocument(doc.file_url);
  return json({ message: "Document deleted" });
});

/** Change who can see it: body { visibility, password?, member_ids } */
export const PATCH = protectWith<P>(async (req, user, { id }) => {
  const uid = user.userId as number;
  const doc = await loadMine(id, uid);
  if (!doc) return json({ message: "Document not found" }, 404);

  const body = await readJson(req);
  const visibility = (body.visibility ?? doc.visibility) as Visibility;
  const password = String(body.password ?? "");
  const memberIds: number[] = Array.isArray(body.member_ids) ? body.member_ids.map(Number).filter(Boolean) : [];
  if (!VISIBILITIES.includes(visibility)) return json({ message: "Invalid visibility" }, 400);

  const access = await resolveTree(uid);
  if (visibility !== "private" && !access)
    return json({ message: "Join or create a family tree first to share documents" }, 400);
  if (doc.tree_id != null && access && doc.tree_id !== access.treeId)
    return json({ message: "Document belongs to another tree" }, 400);

  let allowed: number[] = [];
  if (memberIds.length > 0) {
    if (!access) return json({ message: "No family tree" }, 400);
    const people = (await treePeople(access)).map((p) => p.id);
    const wanted = [...new Set(memberIds)].filter((i) => i !== uid);
    allowed = wanted.filter((i) => people.includes(i));
    if (allowed.length !== wanted.length)
      return json({ message: "Some selected people are not in your family" }, 400);
  }
  if (visibility === "selected" && allowed.length === 0)
    return json({ message: "Choose at least one member" }, 400);

  let hash: string | null = doc.password_hash;
  if (visibility === "private") {
    if (password) {
      if (password.length < 4) return json({ message: "Password must be at least 4 characters" }, 400);
      hash = await bcrypt.hash(password, 10);
    } else if (!hash) {
      return json({ message: "A password is required for a private document" }, 400);
    }
  } else {
    hash = null;
  }

  await exec(
    "UPDATE documents SET visibility = ?, password_hash = ?, tree_id = COALESCE(tree_id, ?) WHERE id = ?",
    [visibility, hash, access?.treeId ?? null, doc.id],
  );
  await exec("DELETE FROM document_access WHERE document_id = ?", [doc.id]);
  if (visibility !== "public") {
    for (const m of allowed)
      await exec("INSERT IGNORE INTO document_access (document_id, user_id) VALUES (?, ?)", [doc.id, m]);
  }
  return json({ message: "Access updated" });
});
