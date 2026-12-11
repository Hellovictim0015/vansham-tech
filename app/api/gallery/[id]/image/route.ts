import { query } from "@/lib/server/db";
import { protectWith, json } from "@/lib/server/http";
import { ensureGallerySchema } from "@/lib/server/schema";
import { resolveTree } from "@/lib/server/tree-access";
import { galleryRelation } from "@/lib/server/gallery";
import { readStoredDocument } from "@/lib/server/storage";

/** Authenticated image bytes for family / selected photos. */
export const GET = protectWith<{ id: string }>(async (_req, user, { id }) => {
  await ensureGallerySchema();
  const uid = user.userId as number;
  const rows = await query("SELECT * FROM gallery WHERE id = ?", [Number(id)]);
  const g = rows[0];
  if (!g) return json({ message: "Not found" }, 404);
  if (!(await galleryRelation(g, uid, await resolveTree(uid)))) return json({ message: "Not found" }, 404);
  const { data, type } = await readStoredDocument(g.photo);
  return new Response(new Uint8Array(data), {
    headers: { "Content-Type": type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" },
  });
});
