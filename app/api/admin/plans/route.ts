import { exec } from "@/lib/server/db";
import { json, readJson } from "@/lib/server/http";
import { protectAdmin } from "@/lib/server/admin";
import { cleanFeatures, listPlans, PLAN_KINDS, type PlanKind } from "@/lib/server/plans";

export const GET = protectAdmin(async (req) => {
  const kind = req.nextUrl.searchParams.get("kind") as PlanKind;
  if (!PLAN_KINDS.includes(kind)) return json({ message: "Invalid kind" }, 400);
  return json({ data: await listPlans(kind, false) });
});

/** body { kind, title, description?, amount (rupees), duration_minutes?, active?, sort_order? } */
export const POST = protectAdmin(async (req) => {
  const b = await readJson(req);
  if (!PLAN_KINDS.includes(b.kind)) return json({ message: "Invalid kind" }, 400);
  const title = String(b.title ?? "").trim();
  const amount = Math.round(Number(b.amount));
  const duration = b.duration_minutes == null || b.duration_minutes === "" ? null : Math.round(Number(b.duration_minutes));
  if (!title) return json({ message: "Title is required" }, 400);
  if (!Number.isFinite(amount) || amount < 1 || amount > 10_000_000) return json({ message: "Enter a price of at least ₹1" }, 400);
  if (duration !== null && (!Number.isFinite(duration) || duration < 1)) return json({ message: "Invalid duration" }, 400);
  if (b.kind === "kul_doc" && duration === null) return json({ message: "Duration is required for Kul Ratna plans" }, 400);
  const r = await exec(
    "INSERT INTO plans (kind, title, description, amount, duration_minutes, active, sort_order, features) VALUES (?,?,?,?,?,?,?,?)",
    [b.kind, title.slice(0, 150), String(b.description ?? "").trim().slice(0, 500) || null, amount, duration, b.active === false ? 0 : 1, Number(b.sort_order) || 0, JSON.stringify(cleanFeatures(b.features))],
  );
  return json({ message: "Plan created", id: r.insertId });
});
