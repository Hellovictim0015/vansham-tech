import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { exec, query } from "@/lib/server/db";
import { handle, json, readJson, getJwtSecret } from "@/lib/server/http";
import { ensureAdminSchema } from "@/lib/server/schema";

const same = (a: string, b: string) => {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
};

// brake against password guessing: 5 wrong tries from one address → locked for 10 minutes
const fails = new Map<string, { n: number; until: number }>();

/**
 * Main-admin login (used by /admin).
 * The login id and password live in the server's environment: ADMIN_LOGIN_ID and ADMIN_PASSWORD.
 * (An existing database account with role='admin' can still log in with its own mobile + password.)
 */
export const POST = handle(async (req) => {
  await ensureAdminSchema();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const f = fails.get(ip);
  if (f && f.until > Date.now()) return json({ message: "बहुत ज़्यादा गलत प्रयास — 10 मिनट बाद कोशिश कीजिए।" }, 429);

  const { mobile_number, password } = await readJson(req);
  const id = String(mobile_number ?? "").trim();
  const pw = String(password ?? "");
  if (!id || !pw) return json({ message: "Login id and password required" }, 400);

  const envId = (process.env.ADMIN_LOGIN_ID || "").trim();
  const envPw = process.env.ADMIN_PASSWORD || "";
  let admin: Record<string, any> | null = null;

  if (envId && envPw.length >= 8 && same(id, envId) && same(pw, envPw)) {
    // the env login maps to one dedicated admin row (created / refreshed here)
    const rows = await query("SELECT * FROM users WHERE mobile_number = ?", [envId.slice(0, 20)]);
    const hash = await bcrypt.hash(envPw, 10);
    if (rows[0]) {
      await exec("UPDATE users SET role = 'admin', blocked = 0, password = ? WHERE id = ?", [hash, rows[0].id]);
      admin = { ...rows[0], role: "admin" };
    } else {
      const r = await exec(
        "INSERT INTO users (name, mobile_number, password, role, payment) VALUES ('मुख्य एडमिन', ?, ?, 'admin', 1)",
        [envId.slice(0, 20), hash],
      );
      admin = { id: r.insertId, name: "मुख्य एडमिन", mobile_number: envId, role: "admin" };
    }
  } else {
    const rows = await query("SELECT * FROM users WHERE mobile_number = ? AND role = 'admin' AND blocked = 0", [id]);
    if (rows[0] && (await bcrypt.compare(pw, rows[0].password))) admin = rows[0];
  }

  if (!admin) {
    const cur = fails.get(ip) ?? { n: 0, until: 0 };
    cur.n += 1;
    if (cur.n >= 5) {
      cur.until = Date.now() + 10 * 60 * 1000;
      cur.n = 0;
    }
    fails.set(ip, cur);
    return json({ message: "Invalid login id or password" }, 401);
  }
  fails.delete(ip);

  const token = jwt.sign({ userId: admin.id, id: admin.id, role: "admin" }, getJwtSecret(), { expiresIn: "1d" });
  return json({
    message: "Admin login successful",
    token,
    admin: { id: admin.id, name: admin.name, mobile_number: admin.mobile_number, role: "admin" },
  });
});
