import { query } from "@/lib/server/db";
import { ensureAdminSchema } from "@/lib/server/schema";

const cache = new Map<number, { blocked: boolean; at: number }>();
const TTL = 15_000;

/** Blocked accounts are refused on every request (cached for a few seconds). */
export async function isBlocked(userId: number | undefined) {
  if (!userId) return false;
  const hit = cache.get(userId);
  if (hit && Date.now() - hit.at < TTL) return hit.blocked;
  await ensureAdminSchema();
  const rows = await query("SELECT blocked FROM users WHERE id = ?", [userId]);
  const blocked = rows.length > 0 && Number(rows[0].blocked) === 1;
  cache.set(userId, { blocked, at: Date.now() });
  return blocked;
}
export function forgetBlock(userId: number) {
  cache.delete(userId);
}
