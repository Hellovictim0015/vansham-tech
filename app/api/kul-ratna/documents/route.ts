import { exec, query } from "@/lib/server/db";
import { protect, json, readJson } from "@/lib/server/http";
import { ensureAdminSchema } from "@/lib/server/schema";
import { getActivePlan } from "@/lib/server/plans";
import { createLedgerOrder, setLedgerRef } from "@/lib/server/payments";
import { resolveTree } from "@/lib/server/tree-access";

/** "Generate document": body { plan_id, name, about } → saves the request and returns a payment order. */
export const POST = protect(async (req, user) => {
  await ensureAdminSchema();
  const { plan_id, name, about } = await readJson(req);
  const n = String(name ?? "").trim();
  const a = String(about ?? "").trim();
  if (!n || !a) return json({ message: "Name and about/story are required" }, 400);
  if (n.length > 150 || a.length > 5000) return json({ message: "Text is too long" }, 400);
  const plan = await getActivePlan(plan_id, "kul_doc");
  if (!plan) return json({ message: "Please choose a valid plan" }, 400);

  const access = await resolveTree(user.userId as number);
  const order = await createLedgerOrder({
    userId: user.userId as number,
    purpose: "kul_doc",
    planId: plan.id,
    amount: plan.amount,
    receipt: `kdoc_${user.userId}_${Date.now()}`,
  });
  const r = await exec(
    `INSERT INTO kul_ratna_doc_requests (user_id, tree_id, name, about, plan_id, plan_title, duration_minutes, amount)
     VALUES (?,?,?,?,?,?,?,?)`,
    [user.userId, access?.treeId ?? null, n, a, plan.id, plan.title, plan.duration_minutes, plan.amount],
  );
  await setLedgerRef(order.id, r.insertId);
  return json({ success: true, request_id: r.insertId, order, amount: plan.amount, plan_title: plan.title });
});

/** My document requests and their status. */
export const GET = protect(async (_req, user) => {
  await ensureAdminSchema();
  const rows = await query(
    `SELECT id, name, plan_title, duration_minutes, amount, payment_status, status, admin_note, created_at
     FROM kul_ratna_doc_requests WHERE user_id = ? ORDER BY id DESC`,
    [user.userId],
  );
  return json({ data: rows });
});
