import { exec, query } from "@/lib/server/db";
import { json, readJson } from "@/lib/server/http";
import { protectAdmin } from "@/lib/server/admin";

/** body { id, decision: "approve" | "remove", note? } */
export const POST = protectAdmin(async (req) => {
  const { id, decision, note } = await readJson(req);
  if (!id || !["approve", "remove"].includes(decision)) return json({ message: "id and decision are required" }, 400);
  const rows = await query("SELECT id FROM gallery WHERE id = ? AND visibility = 'universal'", [Number(id)]);
  if (!rows[0]) return json({ message: "Photo not found" }, 404);
  await exec("UPDATE gallery SET moderation = ?, moderation_note = ? WHERE id = ?", [
    decision === "approve" ? "approved" : "removed",
    decision === "remove" ? String(note ?? "").trim().slice(0, 250) || null : null,
    Number(id),
  ]);
  return json({ message: decision === "approve" ? "Approved" : "Removed" });
});
