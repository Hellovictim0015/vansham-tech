import { query } from "@/lib/server/db";
import { protect, json } from "@/lib/server/http";
import { ensureAdminSchema } from "@/lib/server/schema";
import { resolveTree } from "@/lib/server/tree-access";
import { galleryRelation } from "@/lib/server/gallery";

/** Photos I may see: mine, my family's, ones picked for me, and universal ones. */
export const GET = protect(async (_req, user) => {
  await ensureAdminSchema();
  const uid = user.userId as number;
  const access = await resolveTree(uid);
  const rows = await query(
    `SELECT g.id, g.user_id, g.tree_id, g.title, g.description, g.photo, g.purpose, g.visibility,
            g.created_at, g.moderation, g.moderation_note, u.name AS uploader_name, u.blocked AS uploader_blocked
     FROM gallery g JOIN users u ON u.id = g.user_id
     WHERE g.user_id = ? OR g.visibility = 'universal' OR (g.tree_id IS NOT NULL AND g.tree_id = ?)
     ORDER BY g.id DESC`,
    [uid, access?.treeId ?? -1],
  );
  const out: Record<string, any>[] = [];
  for (const g of rows) {
    const rel = await galleryRelation(g, uid, access);
    if (!rel) {
      continue;
    }
    if (rel !== "mine" && Number(g.uploader_blocked) === 1) continue;
    const isPrivateFile = String(g.photo).startsWith("private:");
    const item: Record<string, any> = {
      id: g.id,
      title: g.title,
      description: g.description,
      purpose: g.purpose,
      visibility: g.visibility,
      moderation: g.moderation ?? "approved",
      moderation_note: g.moderation_note ?? null,
      created_at: g.created_at,
      uploader_name: g.uploader_name,
      relation: rel,
      // private files are fetched with the auth header via /gallery/:id/image
      photo: isPrivateFile ? null : g.photo,
      needs_auth_image: isPrivateFile,
    };
    if (rel === "mine" && g.visibility === "selected") {
      const acc = await query("SELECT user_id FROM gallery_access WHERE gallery_id = ?", [g.id]);
      item.access_user_ids = acc.map((a) => a.user_id);
    }
    out.push(item);
  }
  return json({ total: out.length, data: out });
});
