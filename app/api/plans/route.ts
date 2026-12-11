import { protect, json } from "@/lib/server/http";
import { listPlans, PLAN_KINDS, type PlanKind } from "@/lib/server/plans";

/** Active plans of one kind (registration | kul_doc | dna) — shown to users; set by the main admin. */
export const GET = protect(async (req) => {
  const kind = req.nextUrl.searchParams.get("kind") as PlanKind;
  if (!PLAN_KINDS.includes(kind)) return json({ message: "kind must be registration, kul_doc or dna" }, 400);
  return json({ data: await listPlans(kind) });
});
