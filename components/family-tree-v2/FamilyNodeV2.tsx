"use client";

import React from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { V2LayoutNode } from "@/lib/family-tree-v2-layout";
import { cn } from "@/lib/utils";
import { useFamilyTreeV2Store } from "@/hooks/useFamilyTreeV2Store";

const ORD_F = ["पहली", "दूसरी", "तीसरी", "चौथी"];
const ORD_M = ["पहला", "दूसरा", "तीसरा", "चौथा"];
/** "दूसरी पत्नी" / "दूसरा पति" */
function marriageTitle(n: number, male: boolean) {
  const ord = (male ? ORD_M : ORD_F)[n - 1] ?? `${n}वाँ`;
  return `${ord} ${male ? "पति" : "पत्नी"}`;
}

const FamilyNodeV2 = ({ data, selected }: NodeProps<V2LayoutNode>) => {
  const selectMember = useFamilyTreeV2Store((s) => s.selectMember);
  const openAdd = useFamilyTreeV2Store((s) => s.openAdd);
  const picked = useFamilyTreeV2Store((s) => s.selectedMemberId === data.memberId);
  const isRoot = data.role === "ROOT";
  const isMale = data.gender.toLowerCase() === "male";
  const on = picked || selected;
  const former = data.marriageStatus === "former";
  const spouseLabel = data.marriageOrder && (data.partnerMarriages ?? 0) > 1
    ? `${marriageTitle(data.marriageOrder, isMale)}${former ? " (पूर्व)" : ""}`
    : former ? "पूर्व जीवनसाथी" : "जीवनसाथी";

  return (
    <div className="group cursor-pointer" onClick={() => selectMember(data.memberId)}>
      <div
        className={cn(
          "relative flex h-[104px] w-[208px] items-center gap-3 rounded-sm border-[1.5px] p-3 transition-all duration-200",
          "bg-parchment-light shadow-[0_6px_14px_rgba(60,30,10,.18)] hover:-translate-y-0.5 hover:shadow-[0_10px_20px_rgba(60,30,10,.28)]",
          isRoot ? "border-maroon bg-[#F7E6B4]" : "border-gold-dark",
          former && "opacity-75 saturate-50",
          on && "ring-4 ring-gold ring-offset-2 ring-offset-[#7A1220]/60",
        )}
      >
        <div className="pointer-events-none absolute inset-[3px] border border-gold-dark/40" />
        <Handle type="target" position={Position.Top} className="!opacity-0" />
        <Handle type="source" position={Position.Right} id="sr" className="!opacity-0" />
        <Handle type="source" position={Position.Left} id="sl" className="!opacity-0" />
        <Handle type="target" position={Position.Left} id="tl" className="!opacity-0" />
        <Handle type="target" position={Position.Right} id="tr" className="!opacity-0" />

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
            {isRoot ? "मूल पुरुष / स्त्री" : data.role === "SPOUSE" ? spouseLabel : "परिवार सदस्य"}
          </p>
          <span className="mt-1 w-fit rounded-full border border-gold-dark/50 bg-parchment px-2 py-0.5 text-[9px] font-bold text-maroon">
            {isMale ? "पुरुष" : "स्त्री"}
          </span>
        </div>

        <Handle type="source" position={Position.Bottom} className="!opacity-0" />
      </div>

      {/* "+" buttons: add a child below / add a spouse (next marriage) beside */}
      <button
        type="button"
        title="इनकी संतान जोड़िए"
        aria-label="संतान जोड़िए"
        onClick={(e) => {
          e.stopPropagation();
          openAdd(data.memberId, "child");
        }}
        className="nodrag nopan absolute -bottom-3.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border-2 border-maroon bg-gold-light px-2.5 py-0.5 text-[11px] font-extrabold text-maroon shadow-md transition hover:scale-110 hover:bg-gold"
      >
        <span className="text-sm leading-none">+</span> संतान
      </button>
      {data.role !== "SPOUSE" && (
        <button
          type="button"
          title={data.spouseIds.length > 0 ? "इनका अगला विवाह जोड़िए" : "इनका जीवनसाथी जोड़िए"}
          aria-label="जीवनसाथी जोड़िए"
          onClick={(e) => {
            e.stopPropagation();
            openAdd(data.memberId, "spouse");
          }}
          className="nodrag nopan absolute -right-3 -top-3 z-10 flex items-center gap-1 whitespace-nowrap rounded-full border-2 border-maroon bg-parchment-light px-2 py-0.5 text-[10px] font-extrabold text-maroon shadow-md transition hover:scale-110 hover:bg-gold-light"
        >
          <span className="text-sm leading-none">+</span> {data.spouseIds.length > 0 ? "अगला विवाह" : "जीवनसाथी"}
        </button>
      )}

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
