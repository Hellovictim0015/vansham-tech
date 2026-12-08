"use client";

import React, { useMemo } from "react";
import { Plus } from "lucide-react";
import { TREE_BASE_SVG } from "@/lib/vansham-art";
import { TreeMember } from "@/types/familyTreeV2";

const W = 480;
const H = 436;
const OFFSET_Y = 16;

/* canopy half-width (in svg units) at a given height — keeps medallions inside the foliage */
const HW: [number, number][] = [
  [282, 45], [230, 110], [170, 160], [130, 175], [100, 170], [70, 120], [45, 60],
];
const halfWidth = (y: number) => {
  for (let i = 0; i < HW.length - 1; i++) {
    const [y1, w1] = HW[i];
    const [y2, w2] = HW[i + 1];
    if (y <= y1 && y >= y2) return w1 + ((y - y1) / (y2 - y1)) * (w2 - w1);
  }
  return y > 282 ? 45 : 60;
};

interface Slot {
  id: number;
  x: number;
  y: number;
  r: number;
  m: TreeMember;
}

function layoutSlots(members: TreeMember[]): Slot[] {
  const levels = Array.from(new Set(members.map((m) => m.level))).sort((a, b) => a - b);
  const n = levels.length;
  const slots: Slot[] = [];
  levels.forEach((lv, i) => {
    const group = members.filter((m) => m.level === lv);
    const y0 = n === 1 ? 282 : 282 - (i * 240) / (n - 1);
    const hw = halfWidth(y0);
    const perRow = Math.max(1, Math.floor((2 * hw) / 34) + 1);
    const rows = Math.ceil(group.length / perRow);
    group.forEach((m, k) => {
      const row = Math.floor(k / perRow);
      const inRow = Math.min(perRow, group.length - row * perRow);
      const col = k % perRow;
      const x = inRow === 1 ? 240 : 240 - hw + (col * (2 * hw)) / (inRow - 1);
      const y = y0 + (row - (rows - 1) / 2) * 30;
      slots.push({ id: m.id, x, y, r: m.role === "ROOT" ? 13 : 12, m });
    });
  });
  return slots;
}

/* tiny seeded RNG so leaves are identical on server & client */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n: number) => Math.round(n * 10) / 10;
const GREENS = ["#4E6B2B", "#5F7F34", "#6F9040", "#7E9C4A", "#3F5A25", "#8AA64F", "#A39A3C"];

function frontLeaves(points: { x: number; y: number; r: number; bud?: boolean }[]) {
  const R = rng(20241);
  let out = "";
  points.forEach((pt, i) => {
    let fl = "";
    const nf = pt.bud ? 4 : 7;
    for (let k = 0; k < nf; k++) {
      const ang = ((-15 + (k / (nf - 1)) * 210) * Math.PI) / 180 + (R() - 0.5) * 0.3;
      const x = pt.x + Math.cos(ang) * pt.r * 0.95;
      const y = pt.y + Math.sin(ang) * pt.r * 0.95;
      const a = (ang * 180) / Math.PI + (R() - 0.5) * 40;
      const L = 15 + R() * 8;
      const col = GREENS[Math.floor(R() * GREENS.length)];
      const cls = ["", "b", "c"][k % 3];
      fl += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path class="lf ${cls}" style="animation-delay:${-f(R() * 2)}s" fill="${col}" d="M0 0C${f(L * 0.25)} ${f(-L * 0.4)} ${f(L * 0.75)} ${f(-L * 0.4)} ${f(L)} 0C${f(L * 0.75)} ${f(L * 0.4)} ${f(L * 0.25)} ${f(L * 0.4)} 0 0Z"/></g>`;
    }
    out += `<g class="cl ${i % 2 ? "b" : ""}" style="transform-origin:${f(pt.x)}px ${f(pt.y + 30)}px;animation-delay:${-f(R() * 3)}s">${fl}</g>`;
  });
  return `<svg aria-hidden="true" viewBox="0 -16 480 436" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">${out}</svg>`;
}

const pct = (x: number, y: number, r: number) =>
  `left:${((x / W) * 100).toFixed(2)}%;top:${(((y + OFFSET_Y) / H) * 100).toFixed(2)}%;width:${(((2 * r) / W) * 100).toFixed(2)}%`;

const BUDS = [
  { x: 240, y: 8, r: 14, bud: true, label: "नई कोंपल" },
  { x: 452, y: 172, r: 11, bud: true, label: "संतान" },
];

export function TreeView({
  members,
  selectedId,
  onSelect,
  onAdd,
}: {
  members: TreeMember[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onAdd: () => void;
}) {
  const slots = useMemo(() => layoutSlots(members), [members]);
  const front = useMemo(
    () => frontLeaves([...slots.map((s) => ({ x: s.x, y: s.y, r: s.r })), ...BUDS]),
    [slots],
  );

  return (
    <div className="vs-panel vs-rise mx-auto w-full max-w-[1040px] p-5 sm:p-8">
      <div className="pointer-events-none absolute inset-2.5 border-2 border-double border-gold-dark" />
      <div
        className="vs-treewrap relative mx-auto w-full"
        style={{ containerType: "inline-size", aspectRatio: `${W} / ${H}` }}
      >
        <div
          className="absolute inset-0"
          dangerouslySetInnerHTML={{ __html: TREE_BASE_SVG }}
        />
        {slots.map((s) => {
          const on = s.id === selectedId;
          const elder = s.m.role === "ROOT" || s.m.level === 1;
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              aria-pressed={on}
              aria-label={s.m.full_name}
              className="vs-mdl absolute z-[3] flex aspect-square -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full p-0 font-display"
              style={{
                ...Object.fromEntries(
                  pct(s.x, s.y, s.r)
                    .split(";")
                    .map((kv) => kv.split(":")),
                ),
                fontSize: "max(14px, 2.3cqw)",
                background: elder
                  ? "radial-gradient(circle at 35% 30%,#F8E3A0,#D4A843 60%,#A8751A)"
                  : "radial-gradient(circle at 35% 30%,#A01B2D,#5E0E18)",
                color: elder ? "#5E0E18" : "#F1D58A",
                border: `4px double ${elder ? "#7A1220" : "#E9C46A"}`,
                boxShadow: on
                  ? "0 0 0 4px rgba(233,196,106,.95),0 0 0 7px #7A1220,0 8px 16px rgba(60,30,10,.4)"
                  : "0 5px 10px rgba(60,30,10,.35)",
              }}
            >
              {s.m.full_name.charAt(0)}
              <span
                className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold-dark bg-parchment-light/95 px-2.5 font-semibold leading-normal text-ink"
                style={{ bottom: "calc(100% + 6px)", fontSize: "max(11px, 1.4cqw)" }}
              >
                {s.m.full_name}
              </span>
            </button>
          );
        })}
        {BUDS.map((b, i) => (
          <button
            key={i}
            onClick={onAdd}
            aria-label={`${b.label} — नया सदस्य जोड़िए`}
            className="vs-bud absolute z-[4] flex aspect-square -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-[3px] border-maroon text-maroon-deep"
            style={{
              ...Object.fromEntries(
                pct(b.x, b.y, b.r)
                  .split(";")
                  .map((kv) => kv.split(":")),
              ),
              background: "radial-gradient(circle at 35% 30%,#F8E3A0,#D4A843 60%,#A8751A)",
            }}
          >
            <Plus className="size-[55%]" strokeWidth={3.4} />
            <span
              className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold-light bg-maroon px-3 font-bold text-[#F8EBC8]"
              style={{ top: "calc(100% + 8px)", fontSize: "max(11px, 1.35cqw)" }}
            >
              + {b.label}
            </span>
          </button>
        ))}
        <div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: front }} />
      </div>
      <p className="mt-4 text-center text-sm text-[#6B4A2E]">
        वृक्ष पर माउस ले जाइए — पत्तियाँ हवा में झूमेंगी। सुनहरे <b>+</b> से नया सदस्य जोड़िए।
      </p>
    </div>
  );
}
