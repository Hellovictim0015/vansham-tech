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
}

/** Price always comes from here (the database), never from the browser. */
export async function getActivePlan(id: unknown, kind: PlanKind): Promise<Plan | null> {
  await ensureAdminSchema();
  const rows = await query("SELECT * FROM plans WHERE id = ? AND kind = ? AND active = 1", [Number(id), kind]);
  return (rows[0] as Plan) ?? null;
}

export async function listPlans(kind: PlanKind, onlyActive = true): Promise<Plan[]> {
  await ensureAdminSchema();
  return (await query(
    `SELECT * FROM plans WHERE kind = ? ${onlyActive ? "AND active = 1" : ""} ORDER BY sort_order, amount, id`,
    [kind],
  )) as Plan[];
}
