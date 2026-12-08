import { CHAKRA_SVG, HELIX_SVG } from "@/lib/vansham-art";

const STARS: [number, number][] = [
  [8, 12], [22, 6], [37, 18], [61, 8], [88, 15], [14, 38], [93, 36], [5, 62],
  [30, 74], [71, 66], [90, 82], [48, 91], [18, 94], [64, 48], [82, 58],
];

/**
 * Slowly rotating chakra, expanding rings, drifting DNA helix and twinkling stars.
 * Pure CSS animation (GPU transforms) — no JS on the main thread.
 */
export function SacredBg({
  dark = false,
  cx = "78%",
  cy = "12%",
  size = 820,
  fixed = false,
  stars = false,
}: {
  dark?: boolean;
  cx?: string;
  cy?: string;
  size?: number;
  fixed?: boolean;
  stars?: boolean;
}) {
  const op = dark ? 0.2 : 0.16;
  const color = dark ? "#E9C46A" : "#7A1220";
  return (
    <div
      className={`vs-bg ${fixed ? "vs-bg-fixed" : ""}`}
      aria-hidden="true"
      style={{ color }}
    >
      <div
        className="vs-bg-chakra"
        style={{ left: cx, top: cy, width: size, opacity: op }}
        dangerouslySetInnerHTML={{ __html: CHAKRA_SVG }}
      />
      <div
        className="vs-bg-helix"
        style={{ left: "1.5%", opacity: op }}
        dangerouslySetInnerHTML={{ __html: HELIX_SVG }}
      />
      <div
        className="vs-bg-helix"
        style={{ right: "1.5%", opacity: op }}
        dangerouslySetInnerHTML={{ __html: HELIX_SVG }}
      />
      {stars &&
        STARS.map(([x, y], i) => (
          <span
            key={i}
            className="bg-star absolute rounded-full"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: 3,
              height: 3,
              background: "#E9C46A",
              animationDelay: `${(i % 7) * 0.8}s`,
            }}
          />
        ))}
    </div>
  );
}
