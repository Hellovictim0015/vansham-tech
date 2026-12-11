import { exec } from "@/lib/server/db";
import { protect, json, readJson } from "@/lib/server/http";
import { getActivePlan } from "@/lib/server/plans";
import { createLedgerOrder, setLedgerRef } from "@/lib/server/payments";

/** Book a DNA test: body { plan_id, name, mobile, email, address, city, zip, collection_method } — price comes from the plan. */
export const POST = protect(async (req, user) => {
  const b = await readJson(req);
  const plan = await getActivePlan(b.plan_id, "dna");
  if (!plan) return json({ success: false, message: "Invalid DNA plan" }, 400);
  if (!b.name || !b.mobile || !b.address) return json({ success: false, message: "Name, mobile and address are required" }, 400);

  const order = await createLedgerOrder({
    userId: user.userId as number,
    purpose: "dna",
    planId: plan.id,
    amount: plan.amount,
    receipt: `dna_${user.userId}_${Date.now()}`,
  });
  const result = await exec(
    `INSERT INTO dna_orders
     (user_id,name,mobile,email,address,city,zip,dna_level,plan_id,plan_title,amount,collection_method,razorpay_order_id,payment_status)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      user.userId ?? null,
      b.name,
      b.mobile,
      b.email || null,
      b.address,
      b.city || null,
      b.zip || null,
      plan.title,
      plan.id,
      plan.title,
      plan.amount,
      b.collection_method === "center" ? "center" : "home",
      order.id,
      "pending",
    ],
  );
  await setLedgerRef(order.id, result.insertId);
  return json({ success: true, order_id: result.insertId, razorpay_order_id: order.id, amount: plan.amount, plan_title: plan.title });
});
