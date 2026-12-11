import { exec, query } from "@/lib/server/db";
import { protect, json, readJson } from "@/lib/server/http";
import { ensureKulRatnaSchema } from "@/lib/server/schema";
import { resolveTree } from "@/lib/server/tree-access";

/**
 * Owner-only: approve or reject a member's pending Kul Ratna request.
 * body: { id, decision: "approve" | "reject", note? }
 */
export const POST = protect(async (req, user) => {
  const { id, decision, note } = await readJson(req);
  if (!id || !["approve", "reject"].includes(decision))
    return json({ message: "id and decision (approve|reject) are required" }, 400);
  await ensureKulRatnaSchema();

  const access = await resolveTree(user.userId as number);
  if (!access || !access.isOwner)
    return json({ message: "Only the family admin can approve or reject" }, 403);

  const rows = await query("SELECT * FROM kul_ratna WHERE id = ? AND tree_id = ?", [id, access.treeId]);
  const kr = rows[0];
  if (!kr) return json({ message: "Kul Ratna not found" }, 404);

  const isNew = kr.status === "pending";
  const action: string | null = isNew ? "add" : kr.pending_action;
  if (!action) return json({ message: "Nothing is waiting for approval on this item" }, 400);
  const reason = note?.toString().trim().slice(0, 250) || null;

  if (decision === "approve") {
    if (action === "add") {
      await exec("UPDATE kul_ratna SET status = 'approved', review_note = NULL, reviewed_at = NOW() WHERE id = ?", [id]);
    } else if (action === "update") {
      await exec(
        `UPDATE kul_ratna SET member_id = COALESCE(pending_member_id, member_id),
           title = COALESCE(pending_title, title), description = COALESCE(pending_description, description),
           pending_action = NULL, pending_member_id = NULL, pending_title = NULL,
           pending_description = NULL, review_note = NULL, reviewed_at = NOW() WHERE id = ?`,
        [id],
      );
    } else if (action === "delete") {
      await exec("DELETE FROM kul_ratna WHERE id = ?", [id]);
    }
    return json({ message: "Approved", action });
  }

  // reject
  if (action === "add") {
    await exec("UPDATE kul_ratna SET status = 'rejected', review_note = ?, reviewed_at = NOW() WHERE id = ?", [reason, id]);
  } else {
    // the live item stays as it was; the member sees the note
    await exec(
      `UPDATE kul_ratna SET pending_action = NULL, pending_member_id = NULL, pending_title = NULL,
         pending_description = NULL, review_note = ?, reviewed_at = NOW() WHERE id = ?`,
      [reason, id],
    );
  }
  return json({ message: "Rejected", action });
});
