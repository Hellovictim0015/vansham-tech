import type { ReactNode } from "react";
import { Finial } from "./Finial";

function Roller({ small = false, finials = true }: { small?: boolean; finials?: boolean }) {
  return (
    <div className={`vs-roller ${small ? "sm" : ""}`}>
      <div className="vs-roller-bar" />
      <div className="vs-roller-cap l">
        {finials && <Finial side="l" scale={small ? 0.5 : 1} />}
      </div>
      <div className="vs-roller-cap r">
        {finials && <Finial side="r" scale={small ? 0.5 : 1} />}
      </div>
    </div>
  );
}

/**
 * A royal decree (farmaan): wooden rollers with kalash finials and a parchment body
 * that unrolls on mount. Content fades in like fresh ink.
 */
export function FarmaanScroll({
  children,
  maxWidth = 720,
  dark = false,
  className = "",
  paperClassName = "",
  unroll = true,
}: {
  children: ReactNode;
  maxWidth?: number | string;
  dark?: boolean;
  className?: string;
  paperClassName?: string;
  unroll?: boolean;
}) {
  return (
    <div
      className={`relative w-full mx-auto ${className}`}
      style={{ maxWidth, padding: "0 42px" }}
    >
      <Roller />
      <div className={unroll ? "vs-unroll" : "grid"} style={unroll ? undefined : { gridTemplateRows: "1fr" }}>
        <div className="vs-unroll-in" style={{ margin: "0 4px" }}>
          <div
            className={`vs-paper ${paperClassName}`}
            style={
              dark
                ? { background: "#2E0F14", color: "#F3E3BE", borderColor: "#B8862B" }
                : undefined
            }
          >
            <div className="vs-paper-frame" />
            <div className={unroll ? "vs-ink relative" : "relative"}>{children}</div>
          </div>
        </div>
      </div>
      <Roller />
    </div>
  );
}

export function ScrollRoller(props: { small?: boolean; finials?: boolean }) {
  return <Roller {...props} />;
}
