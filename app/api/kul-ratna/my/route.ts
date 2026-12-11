import { query } from "@/lib/server/db";
import { protect, json } from "@/lib/server/http";
import { ensureKulRatnaSchema } from "@/lib/server/schema";
import { resolveTree } from "@/lib/server/tree-access";

/**
 * Kul Ratna list for my family's tree.
 *  - everyone sees approved items
 *  - owner also sees every pending / rejected item and every pending change request
 *  - a member also sees their own pending / rejected items and their own change requests
 */
export const GET = protect(async (_req, user) => {
  await ensureKulRatnaSchema();
  const access = await resolveTree(user.userId as number);
  if (!access) return json([]);

  const rows = await query(
    `SELECT k.*, f.full_name,
            u.name AS created_by_name, pm.full_name AS pending_member_name
     FROM kul_ratna k
     JOIN family_members f ON k.member_id = f.id
     LEFT JOIN users u ON u.id = k.created_by
     LEFT JOIN family_members pm ON pm.id = k.pending_member_id
     WHERE k.tree_id = ?
     ORDER BY k.id DESC`,
    [access.treeId],
  );

  const out = (rows as Record<string, any>[])
    .map((k): Record<string, any> => {
      const byOwner = k.created_by == null || k.created_by === access.ownerId;
      const mine = k.created_by === user.userId || (access.isOwner && byOwner);
      return {
        ...k,
        is_owner: access.isOwner,
        added_by_owner: byOwner,
        mine,
        // owner can manage anything; a member only what they added
        can_modify: access.isOwner || k.created_by === user.userId,
      };
    })
    .filter((k: Record<string, any>) => access.isOwner || k.status === "approved" || k.created_by === user.userId)
    .map((k): Record<string, any> => {
      // pending change details are only for the owner and the person who asked for them
      if (!access.isOwner && k.created_by !== user.userId) {
        return { ...k, pending_action: null, pending_title: null, pending_description: null, pending_member_id: null, pending_member_name: null, review_note: null };
      }
      return k;
    });
  return json(out);
});
