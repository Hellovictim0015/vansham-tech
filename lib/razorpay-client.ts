"use client";

declare global {
  interface Window {
    Razorpay: any;
  }
}

let loading: Promise<void> | null = null;
export function loadRazorpay(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.Razorpay) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve();
      s.onerror = () => {
        loading = null;
        reject(new Error("Razorpay load failed"));
      };
      document.body.appendChild(s);
    });
  }
  return loading;
}

export interface RazorpayResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

/** Opens Razorpay checkout; resolves with the signed result, or null if the user closes it. */
export async function payWithRazorpay(o: {
  order: { id: string; amount: number; currency: string };
  description: string;
  name?: string;
  contact?: string;
}): Promise<RazorpayResult | null> {
  await loadRazorpay();
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: o.order.amount,
      currency: o.order.currency,
      name: "Vansham",
      description: o.description,
      order_id: o.order.id,
      prefill: { name: o.name || "", contact: o.contact || "" },
      theme: { color: "#7a1220" },
      handler: (r: RazorpayResult) => resolve(r),
      modal: { ondismiss: () => resolve(null) },
    });
    rzp.on("payment.failed", (r: any) => reject(new Error(r?.error?.description || "Payment failed")));
    rzp.open();
  });
}
