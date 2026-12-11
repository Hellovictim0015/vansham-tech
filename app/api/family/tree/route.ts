import { query } from "@/lib/server/db";
import { protect, json } from "@/lib/server/http";
import { ensureMarriageSchema } from "@/lib/server/schema";
import { resolveTree } from "@/lib/server/tree-access";

export const GET = protect(async (_req, user) => {
  await ensureMarriageSchema();
  // owners see their own tree; members (joined by referral code) get read-only access to the owner's
  const access = await resolveTree(user.userId as number);
  if (!access) return json({ message: "Family tree not found" }, 404);
  const treeId = access.treeId;

  const members = await query("SELECT * FROM family_members WHERE tree_id = ?", [treeId]);
  const spouses = await query(
    `SELECT * FROM family_spouses
     WHERE member_id IN (SELECT id FROM family_members WHERE tree_id = ?)
     ORDER BY member_id, marriage_order, id`,
    [treeId],
  );

  // A spouse is always inserted after the partner it was added to, so the
  // member with the larger id in a spouse pair is the SPOUSE (the other keeps its role).
  const spouseSet = new Set<number>();
  spouses.forEach((s) => {
    spouseSet.add(Math.max(s.member_id, s.spouse_id));
  });

  const membersWithRole = members.map((m) => {
    let role = "ROOT";
    if (m.parent_id !== null) role = "CHILD";
    if (spouseSet.has(m.id) && m.parent_id === null) role = "SPOUSE";
    return { ...m, role };
  });

  return json({ tree_id: treeId, members: membersWithRole, spouses });
});
