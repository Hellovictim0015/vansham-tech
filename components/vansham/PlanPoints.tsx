import React from "react";
import { Check } from "lucide-react";

/** The admin-written "what you get" points of a plan. */
export function PlanPoints({ points, className = "" }: { points?: string[]; className?: string }) {
  if (!points || points.length === 0) return null;
  return (
    <ul className={`space-y-1 ${className}`}>
      {points.map((f, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-[#3A2214]">
          <Check className="mt-0.5 size-4 shrink-0 text-maroon" />
          <span>{f}</span>
        </li>
      ))}
    </ul>
  );
}
