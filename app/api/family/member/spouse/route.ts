import { exec, query } from "@/lib/server/db";
import { protect, json, readJson } from "@/lib/server/http";
import { ensureMarriageSchema } from "@/lib/server/schema";

async function myTreeId(userId: number) {
  const trees = await query("SELECT id FROM family_trees WHERE user_id = ? LIMIT 1", [userId]);
  return trees[0]?.id as number | undefined;
}

/** Add a spouse. A member may have several — each gets the next marriage_order. */
export const POST = protect(async (req, user) => {
  const { member_id, full_name, gender, status, about } = await readJson(req);
  if (!member_id || !full_name)
    return json({ message: "member_id and full_name required" }, 400);
  await ensureMarriageSchema();

  const tree_id = await myTreeId(user.userId as number);
  if (!tree_id) return json({ message: "Family tree not found" }, 400);

  const partners = await query("SELECT level, tree_id FROM family_members WHERE id = ?", [
    member_id,
  ]);
  const partner = partners[0];
  if (!partner) return json({ message: "Partner not found" }, 404);
  if (partner.tree_id !== tree_id)
    return json({ message: "Member does not belong to your tree" }, 403);

  const st = status === "former" ? "former" : "current";
  const [{ n }] = await query<{ n: number }>(
    "SELECT COUNT(*) AS n FROM family_spouses WHERE member_id = ?",
    [member_id],
  );

  const spouse = await exec(
    `INSERT INTO family_members (tree_id, parent_id, level, full_name, gender, about)
     VALUES (?, NULL, ?, ?, ?, ?)`,
    [tree_id, partner.level, full_name, gender ?? null, about?.toString().trim() || null],
  );
  const spouseId = spouse.insertId;

  await exec(
    `INSERT INTO family_spouses (member_id, spouse_id, marriage_order, status)
     VALUES (?, ?, ?, ?), (?, ?, 1, ?)`,
    [member_id, spouseId, Number(n) + 1, st, spouseId, member_id, st],
  );
  return json({
    message: "Spouse added",
    spouse_id: spouseId,
    marriage_order: Number(n) + 1,
    tree_id,
  });
});

/** Mark a marriage as current / former (both directions). */
export const PATCH = protect(async (req, user) => {
  const { member_id, spouse_id, status } = await readJson(req);
  if (!member_id || !spouse_id || !["current", "former"].includes(status))
    return json({ message: "member_id, spouse_id and status (current|former) required" }, 400);
  await ensureMarriageSchema();

  const tree_id = await myTreeId(user.userId as number);
  if (!tree_id) return json({ message: "Family tree not found" }, 400);
  const owned = await query(
    "SELECT COUNT(*) AS n FROM family_members WHERE tree_id = ? AND id IN (?, ?)",
    [tree_id, member_id, spouse_id],
  );
  if (Number(owned[0].n) !== 2) return json({ message: "Not allowed" }, 403);

  await exec(
    `UPDATE family_spouses SET status = ?
     WHERE (member_id = ? AND spouse_id = ?) OR (member_id = ? AND spouse_id = ?)`,
    [status, member_id, spouse_id, spouse_id, member_id],
  );
  return json({ message: "Marriage updated" });
});
