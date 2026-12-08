"use client";

import React from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { V2LayoutNode } from "@/lib/family-tree-v2-layout";
import { cn } from "@/lib/utils";
import { useFamilyTreeV2Store } from "@/hooks/useFamilyTreeV2Store";

const FamilyNodeV2 = ({ data, selected }: NodeProps<V2LayoutNode>) => {
  const selectMember = useFamilyTreeV2Store((s) => s.selectMember);
  const picked = useFamilyTreeV2Store((s) => s.selectedMemberId === data.memberId);
  const isRoot = data.role === "ROOT";
  const isMale = data.gender.toLowerCase() === "male";
  const on = picked || selected;

  return (
    <div className="group cursor-pointer" onClick={() => selectMember(data.memberId)}>
      <div
        className={cn(
          "relative flex h-[104px] w-[208px] items-center gap-3 rounded-sm border-[1.5px] p-3 transition-all duration-200",
          "bg-parchment-light shadow-[0_6px_14px_rgba(60,30,10,.18)] hover:-translate-y-0.5 hover:shadow-[0_10px_20px_rgba(60,30,10,.28)]",
          isRoot ? "border-maroon bg-[#F7E6B4]" : "border-gold-dark",
          on && "ring-4 ring-gold ring-offset-2 ring-offset-[#7A1220]/60",
        )}
      >
        <div className="pointer-events-none absolute inset-[3px] border border-gold-dark/40" />
        <Handle type="target" position={Position.Top} className="!opacity-0" />

        <div
          className={cn(
            "relative flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-double font-display text-xl transition-transform group-hover:scale-105",
            isRoot
              ? "border-maroon text-maroon-deep"
              : "border-gold-light text-[#F1D58A]",
          )}
          style={{
            background: isRoot
              ? "radial-gradient(circle at 35% 30%,#F8E3A0,#D4A843 60%,#A8751A)"
              : "radial-gradient(circle at 35% 30%,#A01B2D,#5E0E18)",
          }}
        >
          {data.full_name.charAt(0)}
          {isRoot && (
            <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full border-2 border-parchment-light bg-maroon text-[10px]">
              👑
            </span>
          )}
        </div>

        <div className="relative flex min-w-0 flex-1 flex-col">
          <h3 className="truncate text-sm font-bold tracking-tight text-ink">{data.full_name}</h3>
          <p className="mt-0.5 text-[10px] font-semibold tracking-wider text-[#6B4A2E]">
            {isRoot ? "मूल पुरुष / स्त्री" : data.role === "SPOUSE" ? "जीवनसाथी" : "परिवार सदस्य"}
          </p>
          <span className="mt-1 w-fit rounded-full border border-gold-dark/50 bg-parchment px-2 py-0.5 text-[9px] font-bold text-maroon">
            {isMale ? "पुरुष" : "स्त्री"}
          </span>
        </div>

        <Handle type="source" position={Position.Bottom} className="!opacity-0" />
      </div>

      <div
        className={cn(
          "absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold px-2.5 py-0.5 text-[9px] font-bold shadow-sm",
          isRoot ? "bg-maroon text-gold-light" : "bg-maroon-deep text-parchment-light",
        )}
      >
        {isRoot ? "मूल" : `पीढ़ी ${data.level}`}
      </div>
    </div>
  );
};

export default React.memo(FamilyNodeV2);
