"use client";

import React, { useMemo } from "react";
import { BaseEdge, EdgeProps, getSmoothStepPath } from "@xyflow/react";

/** Parse a polyline path ("M x,y L x,y …") into points. */
function parsePoints(d: string): [number, number][] {
  const nums = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const pts: [number, number][] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
  return pts;
}

/** Walk the polyline and zig-zag it ±amp every `step` px — like a repulsor beam. */
function zigzag(pts: [number, number][], phase: number, step = 11, amp = 3): string {
  if (pts.length < 2) return "";
  let out = `M${pts[0][0]} ${pts[0][1]}`;
  let flip = phase ? 1 : -1;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 0.5) continue;
    const ux = (x2 - x1) / len;
    const uy = (y2 - y1) / len;
    const nx = -uy;
    const ny = ux;
    for (let s = step; s < len - step / 2; s += step) {
      flip = -flip;
      out += `L${(x1 + ux * s + nx * amp * flip).toFixed(1)} ${(y1 + uy * s + ny * amp * flip).toFixed(1)}`;
    }
    out += `L${x2} ${y2}`;
  }
  return out;
}

/**
 * A continuous energy beam flowing top → bottom along a parent→child connector:
 * soft glow + jittering zig-zag core + white-hot inner line + flowing highlights.
 */
export function BeamEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
}: EdgeProps) {
  const { straight, a, b } = useMemo(() => {
    const [path] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      borderRadius: 0,
    });
    const pts = parsePoints(path);
    return { straight: path, a: zigzag(pts, 0), b: zigzag(pts, 1) };
  }, [sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition]);

  return (
    <g className="vs-beam" data-edge={id}>
      <BaseEdge path={straight} style={{ stroke: "#7A1220", strokeWidth: 2, opacity: 0.35 }} />
      <path d={straight} className="vs-beam-glow" />
      <path d={a} className="vs-beam-core">
        <animate attributeName="d" dur="0.42s" repeatCount="indefinite" calcMode="discrete" values={`${a};${b}`} />
      </path>
      <path d={b} className="vs-beam-white">
        <animate attributeName="d" dur="0.42s" repeatCount="indefinite" calcMode="discrete" values={`${b};${a}`} />
      </path>
      <path d={straight} className="vs-beam-dn" />
      <circle cx={sourceX} cy={sourceY} r="4" fill="#FFF6DC" stroke="var(--beam,#FF8A1F)" strokeWidth="2" className="vs-beam-glow" style={{ filter: "none", opacity: 0.9 }} />
    </g>
  );
}

export default React.memo(BeamEdge);
