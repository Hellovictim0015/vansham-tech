import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";

export type PlanKind = "registration" | "kul_doc" | "dna";

export interface PlanItem {
  id: number;
  kind: PlanKind;
  title: string;
  description: string | null;
  amount: number;
  duration_minutes: number | null;
  active: number;
  sort_order: number;
  /** "what you get" bullet points, set by the admin */
  features?: string[];
}

/** 30 → "30 मिनट", 60 → "1 घंटा", 1440 → "1 दिन", 525600 → "1 वर्ष" */
export function formatDuration(min: number | null | undefined) {
  if (!min) return "";
  if (min % 525600 === 0) return `${min / 525600} वर्ष`;
  if (min % 43200 === 0) return `${min / 43200} महीना`;
  if (min % 1440 === 0) return `${min / 1440} दिन`;
  if (min % 60 === 0) return `${min / 60} घंटा`;
  return `${min} मिनट`;
}

export const usePlans = (kind: PlanKind, enabled = true) =>
  useQuery({
    queryKey: ["plans", kind],
    enabled,
    staleTime: 0,
    queryFn: async () => (await apiClient.get<{ data: PlanItem[] }>(`/plans?kind=${kind}`)).data.data,
  });
