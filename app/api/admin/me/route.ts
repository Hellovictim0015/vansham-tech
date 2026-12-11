import { json } from "@/lib/server/http";
import { protectAdmin } from "@/lib/server/admin";

export const GET = protectAdmin(async (_req, admin) => json({ admin }));
