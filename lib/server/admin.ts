import { NextRequest } from "next/server";
import { query } from "@/lib/server/db";
import { protect, protectWith, json, type AuthPayload } from "@/lib/server/http";
import { ensureAdminSchema } from "@/lib/server/schema";

export interface AdminRow {
  id: number;
  name: string;
  role: string;
}

/** The role is read from the DATABASE on every call — a token alone never grants admin. */
async function loadAdmin(user: AuthPayload): Promise<AdminRow | null> {
  await ensureAdminSchema();
  const rows = await query("SELECT id, name, role FROM users WHERE id = ? AND role = 'admin' AND blocked = 0", [
    user.userId ?? user.id,
  ]);
  return (rows[0] as AdminRow) ?? null;
}

export function protectAdmin(handler: (req: NextRequest, admin: AdminRow) => Promise<Response>) {
  return protect(async (req, user) => {
    const admin = await loadAdmin(user);
    if (!admin) return json({ message: "Forbidden — admin only" }, 403);
    return handler(req, admin);
  });
}

export function protectAdminWith<P>(handler: (req: NextRequest, admin: AdminRow, params: P) => Promise<Response>) {
  return protectWith<P>(async (req, user, params) => {
    const admin = await loadAdmin(user);
    if (!admin) return json({ message: "Forbidden — admin only" }, 403);
    return handler(req, admin, params);
  });
}

/** Mobile numbers (comma-separated, env ADMIN_MOBILE_NUMBERS) that may become the main admin when they log in at /admin. */
export function isAdminMobile(mobile: string) {
  return (process.env.ADMIN_MOBILE_NUMBERS || "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean)
    .includes(mobile);
}
