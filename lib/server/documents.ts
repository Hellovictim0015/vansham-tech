import { query } from "@/lib/server/db";
import type { TreeAccess } from "@/lib/server/tree-access";

export type Visibility = "public" | "selected" | "private";
export const VISIBILITIES: Visibility[] = ["public", "selected", "private"];

/**
 * Who may SEE a document in lists. Note: the tree owner / account creator gets NO special
 * access — only the uploader, the chosen people, or (for 'public') the whole tree.
 */
export async function visibleTo(
  doc: Record<string, any>,
  userId: number,
  access: TreeAccess | null,
): Promise<"mine" | "public" | "selected" | "shared" | null> {
  if (doc.user_id === userId) return "mine";
  if (!access || doc.tree_id == null || doc.tree_id !== access.treeId) return null;
  if (doc.visibility === "public") return "public";
  const r = await query("SELECT 1 FROM document_access WHERE document_id = ? AND user_id = ? LIMIT 1", [
    doc.id,
    userId,
  ]);
  if (r.length === 0) return null;
  return doc.visibility === "private" ? "shared" : "selected";
}

/** Tiny in-memory brake against guessing a document password. */
const fails = new Map<string, { n: number; until: number }>();
export function passwordLocked(key: string) {
  const f = fails.get(key);
  return !!f && f.until > Date.now();
}
export function passwordFailed(key: string) {
  const f = fails.get(key) ?? { n: 0, until: 0 };
  f.n += 1;
  if (f.n >= 5) {
    f.until = Date.now() + 5 * 60 * 1000;
    f.n = 0;
  }
  fails.set(key, f);
}
export function passwordOk(key: string) {
  fails.delete(key);
}
