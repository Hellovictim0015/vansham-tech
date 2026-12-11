import { query } from "@/lib/server/db";
import { json } from "@/lib/server/http";
import { protectAdmin } from "@/lib/server/admin";

/** DNA bookings. ?paid=1 shows only paid ones. */
export const GET = protectAdmin(async (req) => {
  const paidOnly = req.nextUrl.searchParams.get("paid") === "1";
  const rows = await query(
    `SELECT id, user_id, name, mobile, email, address, city, zip, dna_level, plan_title, amount, collection_method,
            payment_status, order_status, report_pdf, created_at
     FROM dna_orders ${paidOnly ? "WHERE payment_status = 'paid'" : ""} ORDER BY id DESC LIMIT 300`,
  );
  return json({ data: rows });
});
