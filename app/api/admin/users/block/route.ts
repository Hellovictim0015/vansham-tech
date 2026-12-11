import { exec, query } from "@/lib/server/db";
import { json, readJson } from "@/lib/server/http";
import { protectAdmin } from "@/lib/server/admin";
import { forgetBlock } from "@/lib/server/blocklist";

/** body { user_id, blocked: boolean, reason? } — a blocked user is refused on login and on every request. */
export const POST = protectAdmin(async (req, admin) => {
  const { user_id, blocked, reason } = await readJson(req);
  const id = Number(user_id);
  if (!id || typeof blocked !== "boolean") return json({ message: "user_id and blocked are required" }, 400);
  if (id === admin.id) return json({ message: "You cannot block yourself" }, 400);
  const rows = await query("SELECT id, role FROM users WHERE id = ?", [id]);
  if (!rows[0]) return json({ message: "User not found" }, 404);
  if (rows[0].role === "admin") return json({ message: "Admins cannot be blocked here" }, 400);
  await exec("UPDATE users SET blocked = ?, blocked_reason = ? WHERE id = ?", [
    blocked ? 1 : 0,
    blocked ? String(reason ?? "").trim().slice(0, 250) || null : null,
    id,
  ]);
  forgetBlock(id);
  return json({ message: blocked ? "User blocked" : "User unblocked" });
});
