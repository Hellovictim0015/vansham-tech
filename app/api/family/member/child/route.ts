import { exec, query } from "@/lib/server/db";
import { protect, json, readJson } from "@/lib/server/http";
import { ensureMarriageSchema } from "@/lib/server/schema";

export const POST = protect(async (req, user) => {
  const { parent_id, full_name, gender, other_parent_id, about } = await readJson(req);
  if (!parent_id || !full_name)
    return json({ message: "parent_id and full_name required" }, 400);
  await ensureMarriageSchema();

  const trees = await query("SELECT id FROM family_trees WHERE user_id = ? LIMIT 1", [
    user.userId,
  ]);
  if (trees.length === 0) return json({ message: "Family tree not found for this user" }, 400);
  const tree_id = trees[0].id;

  const parents = await query("SELECT level, tree_id FROM family_members WHERE id = ?", [
    parent_id,
  ]);
  const parent = parents[0];
  if (!parent) return json({ message: "Parent not found" }, 404);
  if (parent.tree_id !== tree_id)
    return json({ message: "Parent does not belong to your tree" }, 403);

  // Which spouse is the child's other parent? Must be a spouse of parent_id.
  let otherParent: number | null = null;
  if (other_parent_id) {
    const ok = await query(
      "SELECT 1 FROM family_spouses WHERE member_id = ? AND spouse_id = ? LIMIT 1",
      [parent_id, other_parent_id],
    );
    if (ok.length === 0)
      return json({ message: "other_parent_id must be a spouse of the parent" }, 400);
    otherParent = Number(other_parent_id);
  }

  const result = await exec(
    `INSERT INTO family_members (tree_id, parent_id, other_parent_id, level, full_name, gender, about)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [tree_id, parent_id, otherParent, parent.level + 1, full_name, gender ?? null, about?.toString().trim() || null],
  );
  return json({ message: "Child member added", member_id: result.insertId, tree_id });
});
