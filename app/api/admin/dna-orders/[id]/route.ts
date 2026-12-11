import { exec } from "@/lib/server/db";
import { json, readJson } from "@/lib/server/http";
import { protectAdminWith } from "@/lib/server/admin";

const STATUSES = ["payment_done", "kit_sent", "sample_received", "processing", "report_ready"];

/** body { order_status } */
export const PATCH = protectAdminWith<{ id: string }>(async (req, _a, { id }) => {
  const { order_status } = await readJson(req);
  if (!STATUSES.includes(order_status)) return json({ message: "Invalid status" }, 400);
  await exec("UPDATE dna_orders SET order_status = ? WHERE id = ? AND payment_status = 'paid'", [order_status, Number(id)]);
  return json({ message: "Status updated" });
});
