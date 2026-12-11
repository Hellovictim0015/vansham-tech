import { protect, json, readJson } from "@/lib/server/http";
import { confirmPayment } from "@/lib/server/payments";

export const POST = protect(async (req, user) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await readJson(req);
  const r = await confirmPayment(user.userId as number, razorpay_order_id, razorpay_payment_id, razorpay_signature);
  if (!r.ok) return json({ message: r.message }, 400);
  return json({ message: "Payment successful", payment: r.purpose === "registration" ? true : undefined, success: true, purpose: r.purpose });
});
