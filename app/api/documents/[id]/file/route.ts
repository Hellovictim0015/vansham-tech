import bcrypt from "bcryptjs";
import { query } from "@/lib/server/db";
import { protectWith, json, readJson } from "@/lib/server/http";
import { ensureDocumentSchema } from "@/lib/server/schema";
import { resolveTree } from "@/lib/server/tree-access";
import { passwordFailed, passwordLocked, passwordOk, visibleTo } from "@/lib/server/documents";
import { readStoredDocument } from "@/lib/server/storage";

/**
 * Open a document (POST so a password can travel in the body, and the client reads it as a blob).
 * - uploader: always
 * - public: everyone in the tree
 * - selected: only the chosen members
 * - private: only people it was shared with, and only with the uploader's password
 * The tree owner has no extra access to someone else's selected / private documents.
 */
export const POST = protectWith<{ id: string }>(async (req, user, { id }) => {
  await ensureDocumentSchema();
  const uid = user.userId as number;
  const rows = await query("SELECT * FROM documents WHERE id = ?", [Number(id)]);
  const doc = rows[0];
  if (!doc) return json({ message: "Document not found" }, 404);

  const rel = await visibleTo(doc, uid, await resolveTree(uid));
  if (!rel) return json({ message: "Document not found" }, 404); // don't reveal it exists

  if (rel === "shared") {
    const key = `${uid}:${doc.id}`;
    if (passwordLocked(key))
      return json({ message: "बहुत ज़्यादा गलत प्रयास — 5 मिनट बाद दोबारा कोशिश कीजिए।" }, 429);
    const { password } = await readJson(req);
    const ok = !!password && !!doc.password_hash && (await bcrypt.compare(String(password), doc.password_hash));
    if (!ok) {
      passwordFailed(key);
      return json({ message: "पासवर्ड गलत है।" }, 403);
    }
    passwordOk(key);
  }

  const { data, type } = await readStoredDocument(doc.file_url);
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
});
