import { exec, query } from "@/lib/server/db";
import { json, readJson } from "@/lib/server/http";
import { protectAdminWith } from "@/lib/server/admin";
import { cleanFeatures } from "@/lib/server/plans";

type P = { id: string };

/** Edit any of title, description, amount, duration_minutes, active, sort_order. Old orders keep the price they were bought at. */
export const PATCH = protectAdminWith<P>(async (req, _a, { id }) => {
  const b = await readJson(req);
  const rows = await query("SELECT * FROM plans WHERE id = ?", [Number(id)]);
  const cur = rows[0];
  if (!cur) return json({ message: "Plan not found" }, 404);

  const title = b.title !== undefined ? String(b.title).trim() : cur.title;
  const amount = b.amount !== undefined ? Math.round(Number(b.amount)) : cur.amount;
  const duration =
    b.duration_minutes !== undefined ? (b.duration_minutes === null || b.duration_minutes === "" ? null : Math.round(Number(b.duration_minutes))) : cur.duration_minutes;
  if (!title) return json({ message: "Title is required" }, 400);
  if (!Number.isFinite(amount) || amount < 1 || amount > 10_000_000) return json({ message: "Enter a price of at least ₹1" }, 400);
  if (duration !== null && (!Number.isFinite(duration) || duration < 1)) return json({ message: "Invalid duration" }, 400);
  if (cur.kind === "kul_doc" && duration === null) return json({ message: "Duration is required for Kul Ratna plans" }, 400);

  await exec(
    "UPDATE plans SET title=?, description=?, amount=?, duration_minutes=?, active=?, sort_order=?, features=? WHERE id=?",
    [
      title.slice(0, 150),
      b.description !== undefined ? String(b.description).trim().slice(0, 500) || null : cur.description,
      amount,
      duration,
      b.active !== undefined ? (b.active ? 1 : 0) : cur.active,
      b.sort_order !== undefined ? Number(b.sort_order) || 0 : cur.sort_order,
      b.features !== undefined ? JSON.stringify(cleanFeatures(b.features)) : cur.features,
      cur.id,
    ],
  );
  return json({ message: "Plan updated" });
});

export const DELETE = protectAdminWith<P>(async (_req, _a, { id }) => {
  await exec("DELETE FROM plans WHERE id = ?", [Number(id)]);
  return json({ message: "Plan deleted" });
});
