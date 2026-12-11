import { query } from "@/lib/server/db";
import type { TreeAccess } from "@/lib/server/tree-access";

export type GalleryVisibility = "family" | "selected" | "universal";
export const GALLERY_VISIBILITIES: GalleryVisibility[] = ["family", "selected", "universal"];
export const PURPOSES = ["Weddings", "Elders", "Ancestral Home", "Travels"];

/**
 * Who may see a photo. The tree owner gets NO special access to 'selected' photos —
 * only the uploader and the people the uploader chose.
 */
export async function galleryRelation(
  g: Record<string, any>,
  userId: number,
  access: TreeAccess | null,
): Promise<"mine" | "family" | "selected" | "universal" | null> {
  if (g.user_id === userId) return "mine";
  // not yet approved / removed by the main admin: only the uploader still sees it
  if (g.moderation && g.moderation !== "approved") return null;
  if (g.visibility === "universal") return "universal";
  if (!access || g.tree_id == null || g.tree_id !== access.treeId) return null;
  if (g.visibility === "family") return "family";
  const r = await query("SELECT 1 FROM gallery_access WHERE gallery_id = ? AND user_id = ? LIMIT 1", [g.id, userId]);
  return r.length ? "selected" : null;
}
