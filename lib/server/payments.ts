import { exec, query } from "@/lib/server/db";
import { getRazorpay, verifySignature } from "@/lib/server/razorpay";
import { ensureAdminSchema } from "@/lib/server/schema";

export type Purpose = "registration" | "kul_doc" | "dna";

/** Creates a Razorpay order for a server-decided amount (rupees) and records it in the ledger. */
export async function createLedgerOrder(opts: {
  userId: number;
  purpose: Purpose;
  planId: number;
  amount: number;
  receipt: string;
  refId?: number | null;
}) {
  await ensureAdminSchema();
  const order = await getRazorpay().orders.create({
    amount: Math.round(opts.amount * 100),
    currency: "INR",
    receipt: opts.receipt.slice(0, 40),
  });
  await exec(
    `INSERT INTO payment_orders (user_id, purpose, plan_id, amount, razorpay_order_id, ref_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [opts.userId, opts.purpose, opts.planId, opts.amount, order.id, opts.refId ?? null],
  );
  return order;
}

/** Attach the row a payment is for (e.g. the DNA order) once it exists. */
export async function setLedgerRef(razorpayOrderId: string, refId: number) {
  await exec("UPDATE payment_orders SET ref_id = ? WHERE razorpay_order_id = ?", [refId, razorpayOrderId]);
}

/**
 * Verifies the Razorpay signature AND that this order was created by this user,
 * then applies what the payment was for. Safe to call twice.
 */
export async function confirmPayment(userId: number, orderId: string, paymentId: string, signature: string) {
  await ensureAdminSchema();
  if (!orderId || !paymentId || !signature || !verifySignature(orderId, paymentId, signature))
    return { ok: false as const, message: "Payment verification failed" };

  const rows = await query("SELECT * FROM payment_orders WHERE razorpay_order_id = ? AND user_id = ?", [orderId, userId]);
  const row = rows[0];
  if (!row) return { ok: false as const, message: "Order not found for this account" };

  if (row.status !== "paid") {
    await exec("UPDATE payment_orders SET status = 'paid', razorpay_payment_id = ? WHERE id = ?", [paymentId, row.id]);
    if (row.purpose === "registration") await exec("UPDATE users SET payment = 1 WHERE id = ?", [userId]);
    else if (row.purpose === "kul_doc" && row.ref_id)
      await exec("UPDATE kul_ratna_doc_requests SET payment_status = 'paid' WHERE id = ? AND user_id = ?", [row.ref_id, userId]);
    else if (row.purpose === "dna" && row.ref_id)
      await exec(
        `UPDATE dna_orders SET payment_status='paid', order_status='payment_done', razorpay_payment_id=?
         WHERE id = ? AND user_id = ?`,
        [paymentId, row.ref_id, userId],
      );
  }
  return { ok: true as const, purpose: row.purpose as Purpose, refId: row.ref_id as number | null };
}
