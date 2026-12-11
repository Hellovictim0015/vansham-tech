import { protect, json } from "@/lib/server/http";
import { resolveTree, treePeople } from "@/lib/server/tree-access";

/** Other people in my family tree that a document can be shared with. */
export const GET = protect(async (_req, user) => {
  const access = await resolveTree(user.userId as number);
  if (!access) return json({ hasTree: false, people: [] });
  const people = (await treePeople(access)).filter((p) => p.id !== user.userId);
  return json({ hasTree: true, people });
});
