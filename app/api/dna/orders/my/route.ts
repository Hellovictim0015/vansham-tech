import { query } from "@/lib/server/db";
import { protect, json } from "@/lib/server/http";
import { ensureAdminSchema } from "@/lib/server/schema";

export const GET = protect(async (_req, user) => {
  await ensureAdminSchema();
  const rows = await query(
    `SELECT id, plan_title, dna_level, amount, payment_status, order_status, report_pdf, created_at
     FROM dna_orders WHERE user_id = ? ORDER BY id DESC`,
    [user.userId],
  );
  return json({ data: rows });
});
