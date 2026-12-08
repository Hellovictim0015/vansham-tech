import { FINIAL_L, FINIAL_R } from "@/lib/vansham-art";

/** Taj-dome style kalash with a continuously waving red cloth, attached to a roller cap. */
export function Finial({ side, scale = 1 }: { side: "l" | "r"; scale?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        transform: scale === 1 ? undefined : `scale(${scale})`,
        transformOrigin: side === "r" ? "100% 0" : "0 0",
      }}
      dangerouslySetInnerHTML={{ __html: side === "r" ? FINIAL_R : FINIAL_L }}
    />
  );
}
