import { TREE_SVG } from "@/lib/vansham-art";

/** Realistic vansh-vriksh: roots, flat ground with grass, canopy with family medallions. Leaves sway on hover. */
export function TreeArt({ className = "", maxWidth = 560 }: { className?: string; maxWidth?: number }) {
  return (
    <div
      className={className}
      style={{ maxWidth, margin: "0 auto", contentVisibility: "auto" }}
      dangerouslySetInnerHTML={{ __html: TREE_SVG }}
    />
  );
}
