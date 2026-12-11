import { query } from "@/lib/server/db";
import { handle, json } from "@/lib/server/http";
import { ensureAdminSchema } from "@/lib/server/schema";

/** PUBLIC (no login): random universal photos for the landing page. */
export const dynamic = "force-dynamic";
export const GET = handle(async (req) => {
  await ensureAdminSchema();
  const n = Math.min(Math.max(Number(req.nextUrl.searchParams.get("limit")) || 18, 1), 40);
  const rows = await query(
    `SELECT g.id, g.title, g.description, g.photo, g.purpose, u.name AS uploader_name
     FROM gallery g JOIN users u ON u.id = g.user_id
     WHERE g.visibility = 'universal' AND g.moderation = 'approved' AND u.blocked = 0 AND g.photo LIKE '/api/uploads/%'
     ORDER BY RAND() LIMIT ${n}`,
  );
  const total = await query(`SELECT COUNT(*) AS c, COUNT(DISTINCT g2.user_id) AS creators FROM gallery g2 JOIN users u2 ON u2.id = g2.user_id WHERE g2.visibility = 'universal' AND g2.moderation = 'approved' AND u2.blocked = 0`);
  return json({ data: rows, total: total[0]?.c ?? 0, creators: total[0]?.creators ?? 0 });
});
