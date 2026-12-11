import { protect, json } from "@/lib/server/http";
import { resolveTree } from "@/lib/server/tree-access";

/** Am I the tree's owner (admin) or a member who joined by referral code? */
export const GET = protect(async (_req, user) => {
  const a = await resolveTree(user.userId as number);
  return json({ role: !a ? "none" : a.isOwner ? "owner" : "member" });
});
