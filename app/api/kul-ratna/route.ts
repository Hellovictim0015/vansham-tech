import { exec, query } from "@/lib/server/db";
import { protect, json, readJson } from "@/lib/server/http";
import { ensureKulRatnaSchema } from "@/lib/server/schema";
import { resolveTree } from "@/lib/server/tree-access";

/**
 * Add a Kul Ratna.
 *  - owner (created the tree): goes live immediately
 *  - member (joined by referral code): saved as 'pending' until the owner approves
 */
export const POST = protect(async (req, user) => {
  const { member_id, title, description } = await readJson(req);
  if (!member_id || !title?.toString().trim() || !description?.toString().trim())
    return json({ message: "member_id, title and description are required" }, 400);
  await ensureKulRatnaSchema();

  const access = await resolveTree(user.userId as number);
  if (!access) return json({ message: "Tree not found" }, 404);

  const m = await query("SELECT id FROM family_members WHERE id = ? AND tree_id = ?", [
    member_id,
    access.treeId,
  ]);
  if (m.length === 0) return json({ message: "Member does not belong to this tree" }, 403);

  const status = access.isOwner ? "approved" : "pending";
  const result = await exec(
    `INSERT INTO kul_ratna (tree_id, member_id, title, description, created_by, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [access.treeId, member_id, title.toString().trim(), description.toString().trim(), user.userId, status],
  );
  return json({
    message: access.isOwner
      ? "Kul Ratna added"
      : "Kul Ratna submitted — waiting for the family admin's approval",
    id: result.insertId,
    status,
  });
});

/**
 * Edit a Kul Ratna (body: id, member_id?, title, description).
 *  - owner: applied directly (any item)
 *  - member: only their own item. A live item becomes a pending 'update' (old text stays live
 *    until approval); an item that was never approved / was rejected is simply edited and re-submitted.
 */
export const PATCH = protect(async (req, user) => {
  const { id, member_id, title, description } = await readJson(req);
  if (!id || !title?.toString().trim() || !description?.toString().trim())
    return json({ message: "id, title and description are required" }, 400);
  await ensureKulRatnaSchema();

  const access = await resolveTree(user.userId as number);
  if (!access) return json({ message: "Tree not found" }, 404);
  const rows = await query("SELECT * FROM kul_ratna WHERE id = ? AND tree_id = ?", [id, access.treeId]);
  const kr = rows[0];
  if (!kr) return json({ message: "Kul Ratna not found" }, 404);

  const newMember = member_id ?? kr.member_id;
  const m = await query("SELECT id FROM family_members WHERE id = ? AND tree_id = ?", [
    newMember,
    access.treeId,
  ]);
  if (m.length === 0) return json({ message: "Member does not belong to this tree" }, 403);
  const t = title.toString().trim();
  const d = description.toString().trim();

  if (access.isOwner) {
    await exec(
      `UPDATE kul_ratna SET member_id = ?, title = ?, description = ?, status = 'approved',
         pending_action = NULL, pending_member_id = NULL, pending_title = NULL,
         pending_description = NULL, review_note = NULL WHERE id = ?`,
      [newMember, t, d, id],
    );
    return json({ message: "Kul Ratna updated", status: "approved" });
  }

  // members may only touch what they added themselves
  if (kr.created_by !== user.userId)
    return json({ message: "You can only change Kul Ratna that you added" }, 403);

  if (kr.status !== "approved") {
    // never approved (pending) or rejected: edit in place and (re)submit for approval
    await exec(
      `UPDATE kul_ratna SET member_id = ?, title = ?, description = ?, status = 'pending',
         review_note = NULL WHERE id = ?`,
      [newMember, t, d, id],
    );
    return json({ message: "Updated — waiting for the family admin's approval", status: "pending" });
  }

  await exec(
    `UPDATE kul_ratna SET pending_action = 'update', pending_member_id = ?, pending_title = ?,
       pending_description = ?, review_note = NULL WHERE id = ?`,
    [newMember, t, d, id],
  );
  return json({ message: "Change submitted — waiting for the family admin's approval", status: "approved", pending_action: "update" });
});

/**
 * Delete a Kul Ratna (?id=).
 *  - owner: deleted directly
 *  - member: only their own. A live item gets a pending 'delete' request; an item that was never
 *    approved (or was rejected) is removed straight away since nothing live is affected.
 */
export const DELETE = protect(async (req, user) => {
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) return json({ message: "id is required" }, 400);
  await ensureKulRatnaSchema();

  const access = await resolveTree(user.userId as number);
  if (!access) return json({ message: "Tree not found" }, 404);
  const rows = await query("SELECT * FROM kul_ratna WHERE id = ? AND tree_id = ?", [id, access.treeId]);
  const kr = rows[0];
  if (!kr) return json({ message: "Kul Ratna not found" }, 404);

  if (access.isOwner) {
    await exec("DELETE FROM kul_ratna WHERE id = ?", [id]);
    return json({ message: "Kul Ratna deleted", deleted: true });
  }
  if (kr.created_by !== user.userId)
    return json({ message: "You can only delete Kul Ratna that you added" }, 403);

  if (kr.status !== "approved") {
    await exec("DELETE FROM kul_ratna WHERE id = ?", [id]);
    return json({ message: "Kul Ratna deleted", deleted: true });
  }
  await exec(
    `UPDATE kul_ratna SET pending_action = 'delete', pending_member_id = NULL, pending_title = NULL,
       pending_description = NULL, review_note = NULL WHERE id = ?`,
    [id],
  );
  return json({ message: "Delete request submitted — waiting for the family admin's approval", deleted: false, pending_action: "delete" });
});
