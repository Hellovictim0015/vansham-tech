import { query } from "@/lib/server/db";
import { ensureAdminSchema } from "@/lib/server/schema";

export type PlanKind = "registration" | "kul_doc" | "dna";
export const PLAN_KINDS: PlanKind[] = ["registration", "kul_doc", "dna"];

export interface Plan {
  id: number;
  kind: PlanKind;
  title: string;
  description: string | null;
  amount: number;
  duration_minutes: number | null;
  active: number;
  sort_order: number;
  features: string[];
}

/** DB stores features as JSON text; everywhere else it is a string[]. */
function normalize(row: Record<string, any>): Plan {
  let features: string[] = [];
  try {
    const f = JSON.parse(row.features ?? "[]");
    if (Array.isArray(f)) features = f.map(String);
  } catch {}
  return { ...(row as Plan), features };
}

/** Cleans admin input: trimmed, non-empty, at most 12 points of 150 characters. */
export function cleanFeatures(input: unknown): string[] {
  const list = Array.isArray(input) ? input : typeof input === "string" ? input.split("\n") : [];
  return list.map((x) => String(x).trim().slice(0, 150)).filter(Boolean).slice(0, 12);
}

/** Price always comes from here (the database), never from the browser. */
export async function getActivePlan(id: unknown, kind: PlanKind): Promise<Plan | null> {
  await ensureAdminSchema();
  const rows = await query("SELECT * FROM plans WHERE id = ? AND kind = ? AND active = 1", [Number(id), kind]);
  return rows[0] ? normalize(rows[0]) : null;
}

export async function listPlans(kind: PlanKind, onlyActive = true): Promise<Plan[]> {
  await ensureAdminSchema();
  const rows = await query(
    `SELECT * FROM plans WHERE kind = ? ${onlyActive ? "AND active = 1" : ""} ORDER BY sort_order, amount, id`,
    [kind],
  );
  return rows.map(normalize);
}
