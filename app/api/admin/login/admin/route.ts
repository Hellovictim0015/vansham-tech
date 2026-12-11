import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { exec, query } from "@/lib/server/db";
import { handle, json, readJson, getJwtSecret } from "@/lib/server/http";
import { ensureAdminSchema } from "@/lib/server/schema";
import { isAdminMobile } from "@/lib/server/admin";

/**
 * Main-admin login (used by /admin). The account must exist (register normally first) and be an admin:
 * role='admin' in the database, or its mobile listed in ADMIN_MOBILE_NUMBERS (promoted on first login here).
 */
export const POST = handle(async (req) => {
  await ensureAdminSchema();
  const { mobile_number, password } = await readJson(req);
  if (!mobile_number || !password) return json({ message: "Mobile number and password required" }, 400);

  const rows = await query("SELECT * FROM users WHERE mobile_number = ?", [mobile_number]);
  const admin = rows[0];
  // same message for "no such user" and "not an admin" so this can't be used to probe accounts
  if (!admin || !(await bcrypt.compare(password, admin.password)))
    return json({ message: "Invalid mobile number or password" }, 401);
  if (Number(admin.blocked) === 1) return json({ message: "Account blocked" }, 403);

  if (admin.role !== "admin") {
    if (!isAdminMobile(String(mobile_number))) return json({ message: "Invalid mobile number or password" }, 401);
    await exec("UPDATE users SET role = 'admin' WHERE id = ?", [admin.id]);
    admin.role = "admin";
  }

  const token = jwt.sign({ userId: admin.id, id: admin.id, role: "admin" }, getJwtSecret(), { expiresIn: "1d" });
  return json({
    message: "Admin login successful",
    token,
    admin: { id: admin.id, name: admin.name, mobile_number: admin.mobile_number, role: "admin" },
  });
});
