import { query } from "@/lib/server/db";
import { json } from "@/lib/server/http";
import { protectAdmin } from "@/lib/server/admin";

/** ?q=search (name / mobile)  &filter=all|blocked|purchased|unpaid|members|creators */
export const GET = protectAdmin(async (req) => {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  const filter = req.nextUrl.searchParams.get("filter") ?? "all";
  const where: string[] = ["u.role <> 'admin'"];
  const params: unknown[] = [];
  if (q) {
    where.push("(u.name LIKE ? OR u.mobile_number LIKE ?)");
    params.push(`%${q}%`, `%${q}%`);
  }
  if (filter === "blocked") where.push("u.blocked = 1");
  if (filter === "purchased") where.push("u.payment = 1");
  if (filter === "unpaid") where.push("u.payment = 0");
  if (filter === "members") where.push("u.referral_status = 1");
  if (filter === "creators") where.push("EXISTS (SELECT 1 FROM family_trees t WHERE t.user_id = u.id)");
  const rows = await query(
    `SELECT u.id, u.name, u.mobile_number, u.payment, u.referral_status, u.blocked, u.blocked_reason, u.created_at,
            (SELECT COUNT(*) FROM family_trees t WHERE t.user_id = u.id) AS trees
     FROM users u WHERE ${where.join(" AND ")} ORDER BY u.id DESC LIMIT 300`,
    params,
  );
  return json({ data: rows });
});
