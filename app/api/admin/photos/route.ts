import { query } from "@/lib/server/db";
import { json } from "@/lib/server/http";
import { protectAdmin } from "@/lib/server/admin";

/**
 * Photos the uploader chose to make UNIVERSAL (public). Family-only and selected-member
 * photos are private to those people and are deliberately not shown to the admin.
 * ?status=pending|approved|removed
 */
export const GET = protectAdmin(async (req) => {
  const status = req.nextUrl.searchParams.get("status") ?? "pending";
  if (!["pending", "approved", "removed"].includes(status)) return json({ message: "Invalid status" }, 400);
  const rows = await query(
    `SELECT g.id, g.title, g.description, g.photo, g.purpose, g.moderation, g.moderation_note, g.created_at,
            u.id AS user_id, u.name AS uploader_name, u.mobile_number, u.blocked
     FROM gallery g JOIN users u ON u.id = g.user_id
     WHERE g.visibility = 'universal' AND g.moderation = ? ORDER BY g.id DESC LIMIT 200`,
    [status],
  );
  return json({ data: rows });
});
