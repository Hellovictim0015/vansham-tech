import { exec, query } from "@/lib/server/db";
import { protectWith, json, readJson } from "@/lib/server/http";
import { ensureGallerySchema } from "@/lib/server/schema";
import { resolveTree, treePeople } from "@/lib/server/tree-access";
import { GALLERY_VISIBILITIES, type GalleryVisibility } from "@/lib/server/gallery";
import { deleteStoredDocument } from "@/lib/server/storage";

type P = { id: string };

/** Only the uploader can change or delete a photo (not the tree owner). */
async function loadMine(idStr: string, uid: number) {
  await ensureGallerySchema();
  const rows = await query("SELECT * FROM gallery WHERE id = ?", [Number(idStr)]);
  const g = rows[0];
  return g && g.user_id === uid ? g : null;
}

export const DELETE = protectWith<P>(async (_req, user, { id }) => {
  const g = await loadMine(id, user.userId as number);
  if (!g) return json({ message: "Photo not found" }, 404);
  await exec("DELETE FROM gallery_access WHERE gallery_id = ?", [g.id]);
  await exec("DELETE FROM gallery WHERE id = ?", [g.id]);
  await deleteStoredDocument(g.photo);
  return json({ message: "Photo deleted" });
});

/** Change who can see it: { visibility: family|selected, member_ids }. A photo already made universal stays public. */
export const PATCH = protectWith<P>(async (req, user, { id }) => {
  const uid = user.userId as number;
  const g = await loadMine(id, uid);
  if (!g) return json({ message: "Photo not found" }, 404);
  const body = await readJson(req);
  const visibility = (body.visibility ?? g.visibility) as GalleryVisibility;
  if (!GALLERY_VISIBILITIES.includes(visibility)) return json({ message: "Invalid visibility" }, 400);
  // the file location depends on public/private storage, so universal can't be switched after upload
  if ((visibility === "universal") !== (g.visibility === "universal"))
    return json({ message: "Universal photos can't be switched; upload again with the other setting" }, 400);

  let allowed: number[] = [];
  if (visibility === "selected") {
    const access = await resolveTree(uid);
    if (!access) return json({ message: "No family tree" }, 400);
    const people = (await treePeople(access)).map((p) => p.id);
    const wanted = [...new Set<number>((Array.isArray(body.member_ids) ? body.member_ids : []).map(Number))].filter((i) => i && i !== uid);
    allowed = wanted.filter((i) => people.includes(i));
    if (allowed.length !== wanted.length) return json({ message: "Some selected people are not in your family" }, 400);
    if (allowed.length === 0) return json({ message: "Choose at least one member" }, 400);
  }
  await exec("UPDATE gallery SET visibility = ? WHERE id = ?", [visibility, g.id]);
  await exec("DELETE FROM gallery_access WHERE gallery_id = ?", [g.id]);
  for (const m of allowed) await exec("INSERT IGNORE INTO gallery_access (gallery_id, user_id) VALUES (?, ?)", [g.id, m]);
  return json({ message: "Access updated" });
});
