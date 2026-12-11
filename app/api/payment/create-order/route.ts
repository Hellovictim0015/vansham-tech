import { protect, json, readJson } from "@/lib/server/http";
import { getActivePlan } from "@/lib/server/plans";
import { createLedgerOrder } from "@/lib/server/payments";

/** Registration payment. The price is the chosen plan's price from the database; any amount sent by the browser is ignored. */
export const POST = protect(async (req, user) => {
  const { plan_id } = await readJson(req);
  const plan = await getActivePlan(plan_id, "registration");
  if (!plan) return json({ message: "Please choose a valid plan" }, 400);
  const order = await createLedgerOrder({
    userId: user.userId as number,
    purpose: "registration",
    planId: plan.id,
    amount: plan.amount,
    receipt: `reg_${user.userId}_${Date.now()}`,
  });
  return json({ success: true, order, plan: { id: plan.id, title: plan.title, amount: plan.amount } });
});
