import { query } from "@/lib/server/db";

export interface TreeAccess {
  treeId: number;
  ownerId: number;
  /** true → this user created the tree (the "admin"). false → joined with the owner's referral code. */
  isOwner: boolean;
}

/**
 * Which family tree does this user work with?
 *  - the account that created a tree is its OWNER
 *  - a user who joined with someone's referral code is a MEMBER of that owner's tree
 */
export async function resolveTree(userId: number): Promise<TreeAccess | null> {
  const own = await query("SELECT id FROM family_trees WHERE user_id = ? LIMIT 1", [userId]);
  if (own.length > 0) return { treeId: own[0].id, ownerId: userId, isOwner: true };

  const me = await query("SELECT referral_number, referral_status FROM users WHERE id = ?", [userId]);
  const u = me[0];
  if (!u || Number(u.referral_status) !== 1 || !u.referral_number) return null;

  const owner = await query("SELECT id FROM users WHERE my_referral_code = ? LIMIT 1", [
    u.referral_number,
  ]);
  if (owner.length === 0) return null;
  const tree = await query("SELECT id FROM family_trees WHERE user_id = ? LIMIT 1", [owner[0].id]);
  if (tree.length === 0) return null;
  return { treeId: tree[0].id, ownerId: owner[0].id, isOwner: false };
}

/** Everyone who belongs to this tree: its owner plus members who joined with the owner's referral code. */
export async function treePeople(access: TreeAccess) {
  const owner = await query("SELECT id, name, my_referral_code FROM users WHERE id = ?", [access.ownerId]);
  if (owner.length === 0) return [];
  const members = await query(
    "SELECT id, name FROM users WHERE referral_number = ? AND referral_status = 1 AND id <> ?",
    [owner[0].my_referral_code, access.ownerId],
  );
  return [
    { id: owner[0].id as number, name: owner[0].name as string, role: "owner" as const },
    ...members.map((m) => ({ id: m.id as number, name: m.name as string, role: "member" as const })),
  ];
}
