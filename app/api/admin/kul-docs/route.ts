import { query } from "@/lib/server/db";
import { json } from "@/lib/server/http";
import { protectAdmin } from "@/lib/server/admin";

/** Paid "Generate document" requests from the Kul Ratna page. */
export const GET = protectAdmin(async () => {
  const rows = await query(
    `SELECT r.id, r.name, r.about, r.plan_title, r.duration_minutes, r.amount, r.payment_status, r.status, r.admin_note, r.created_at,
            u.name AS user_name, u.mobile_number
     FROM kul_ratna_doc_requests r JOIN users u ON u.id = r.user_id
     WHERE r.payment_status = 'paid' ORDER BY r.id DESC LIMIT 300`,
  );
  return json({ data: rows });
});
