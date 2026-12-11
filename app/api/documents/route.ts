import bcrypt from "bcryptjs";
import { exec, query } from "@/lib/server/db";
import { protect, json } from "@/lib/server/http";
import { ensureDocumentSchema } from "@/lib/server/schema";
import { resolveTree, treePeople } from "@/lib/server/tree-access";
import { visibleTo, VISIBILITIES, type Visibility } from "@/lib/server/documents";
import { DOC_TYPES, MAX_UPLOAD_BYTES, savePrivateFile } from "@/lib/server/storage";

/** Documents I may see: mine, the family's public ones, ones picked for me, ones shared with me. */
export const GET = protect(async (_req, user) => {
  await ensureDocumentSchema();
  const uid = user.userId as number;
  const access = await resolveTree(uid);

  const rows = await query(
    `SELECT d.id, d.user_id, d.tree_id, d.title, d.description, d.visibility, d.file_name,
            d.created_at, (d.password_hash IS NOT NULL) AS has_password, u.name AS uploader_name
     FROM documents d JOIN users u ON u.id = d.user_id
     WHERE d.user_id = ? OR (d.tree_id IS NOT NULL AND d.tree_id = ?)
     ORDER BY d.id DESC`,
    [uid, access?.treeId ?? -1],
  );

  const out: Record<string, any>[] = [];
  for (const d of rows) {
    const rel = await visibleTo(d, uid, access);
    if (!rel) continue;
    const base: Record<string, any> = {
      id: d.id,
      title: d.title,
      description: d.description,
      visibility: d.visibility,
      file_name: d.file_name,
      created_at: d.created_at,
      uploader_name: d.uploader_name,
      relation: rel,
      // 'shared' private docs open only with the uploader's password
      needs_password: rel === "shared",
    };
    if (rel === "mine") {
      const acc = await query("SELECT user_id FROM document_access WHERE document_id = ?", [d.id]);
      base.access_user_ids = acc.map((a) => a.user_id);
    }
    out.push(base);
  }
  return json({ data: out });
});

/** Upload a PDF / image with a visibility. multipart: title, description, file, visibility, password, member_ids (JSON) */
export const POST = protect(async (req, user) => {
  await ensureDocumentSchema();
  const uid = user.userId as number;
  const form = await req.formData();
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const visibility = String(form.get("visibility") ?? "") as Visibility;
  const password = String(form.get("password") ?? "");
  const file = form.get("file");
  let memberIds: number[] = [];
  try {
    memberIds = JSON.parse(String(form.get("member_ids") ?? "[]")).map(Number).filter(Boolean);
  } catch {
    return json({ message: "member_ids is invalid" }, 400);
  }

  if (!title) return json({ message: "Title is required" }, 400);
  if (!VISIBILITIES.includes(visibility)) return json({ message: "Invalid visibility" }, 400);
  if (!(file instanceof File) || file.size === 0) return json({ message: "File is required" }, 400);
  if (file.size > MAX_UPLOAD_BYTES) return json({ message: "File exceeds 5 MB" }, 400);
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!DOC_TYPES[ext] || !Object.values(DOC_TYPES).includes(file.type))
    return json({ message: "Only PDF, JPG, PNG or WEBP files are allowed" }, 400);
  if (visibility === "private" && password.length < 4)
    return json({ message: "A password of at least 4 characters is required for a private document" }, 400);

  const access = await resolveTree(uid);
  if (visibility !== "private" && !access)
    return json({ message: "Join or create a family tree first to share documents" }, 400);

  // only people of my own tree can be chosen
  let allowed: number[] = [];
  if (memberIds.length > 0) {
    if (!access) return json({ message: "No family tree" }, 400);
    const people = (await treePeople(access)).map((p) => p.id);
    allowed = [...new Set(memberIds)].filter((id) => id !== uid && people.includes(id));
    if (allowed.length !== new Set(memberIds.filter((i) => i !== uid)).size)
      return json({ message: "Some selected people are not in your family" }, 400);
  }
  if (visibility === "selected" && allowed.length === 0)
    return json({ message: "Choose at least one member" }, 400);

  const fileUrl = await savePrivateFile(file);
  const hash = visibility === "private" ? await bcrypt.hash(password, 10) : null;
  const result = await exec(
    `INSERT INTO documents (user_id, tree_id, title, description, file_url, file_name, visibility, password_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [uid, access?.treeId ?? null, title, description, fileUrl, file.name.slice(0, 250), visibility, hash],
  );
  if (visibility !== "public") {
    for (const id of allowed)
      await exec("INSERT IGNORE INTO document_access (document_id, user_id) VALUES (?, ?)", [result.insertId, id]);
  }
  return json({ message: "Document uploaded", id: result.insertId });
});
