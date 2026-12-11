import { exec } from "@/lib/server/db";
import { json, readJson } from "@/lib/server/http";
import { protectAdminWith } from "@/lib/server/admin";

/** body { status: "new" | "done" | "rejected", note? } */
export const PATCH = protectAdminWith<{ id: string }>(async (req, _a, { id }) => {
  const { status, note } = await readJson(req);
  if (!["new", "done", "rejected"].includes(status)) return json({ message: "Invalid status" }, 400);
  await exec("UPDATE kul_ratna_doc_requests SET status = ?, admin_note = ? WHERE id = ? AND payment_status = 'paid'", [
    status,
    String(note ?? "").trim().slice(0, 250) || null,
    Number(id),
  ]);
  return json({ message: "Updated" });
});
