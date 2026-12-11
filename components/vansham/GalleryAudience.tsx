"use client";

import React from "react";
import { useDocPeople } from "@/hooks/api/useDocuments";
import type { GalleryVisibility } from "@/types/gallery";

export const GAL_VIS_LABEL: Record<GalleryVisibility, string> = {
  family: "पब्लिक एज़ अ फ़ैमिली — पूरा परिवार देखे",
  selected: "चुने हुए सदस्य — सिर्फ़ टिक किए हुए देखें",
  universal: "यूनिवर्सल — वंशम के सभी लोग देखें",
};

/** "who can see this photo": a 3-way dropdown + (for 'selected') a tick-list of family members. */
export function GalleryAudience({
  visibility,
  setVisibility,
  memberIds,
  setMemberIds,
  lockUniversal,
}: {
  visibility: GalleryVisibility;
  setVisibility: (v: GalleryVisibility) => void;
  memberIds: number[];
  setMemberIds: (v: number[]) => void;
  /** when editing, universal can't be switched to/from */
  lockUniversal?: boolean;
}) {
  const { data } = useDocPeople();
  const people = data?.people ?? [];
  const noTree = data && !data.hasTree;
  const toggle = (id: number) =>
    setMemberIds(memberIds.includes(id) ? memberIds.filter((x) => x !== id) : [...memberIds, id]);

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1.5 block text-sm font-bold text-maroon">कौन देख सकता है?</label>
        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as GalleryVisibility)}
          className="vs-input"
        >
          {(Object.keys(GAL_VIS_LABEL) as GalleryVisibility[]).map((v) => (
            <option
              key={v}
              value={v}
              disabled={(noTree && v !== "universal") || (!!lockUniversal && (v === "universal") !== (visibility === "universal"))}
            >
              {GAL_VIS_LABEL[v]}
            </option>
          ))}
        </select>
        {noTree && <p className="mt-1 text-xs text-[#8A6E4A]">परिवार-वृक्ष से जुड़ने के बाद ही परिवार वाले विकल्प चलेंगे।</p>}
      </div>

      {visibility === "family" && (
        <p className="rounded-md bg-parchment-deep/50 p-3 text-sm text-[#5A3D26]">
          आपके परिवार के सभी सदस्य और वृक्ष के निर्माता इसे देख पाएँगे।
        </p>
      )}
      {visibility === "universal" && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          यह फ़ोटो सबके लिए खुली होगी — वंशम के सभी उपयोगकर्ता और होम पेज पर आने वाले लोग भी इसे देख सकते हैं।
        </p>
      )}
      {visibility === "selected" && (
        <div>
          <label className="mb-1.5 block text-sm font-bold text-maroon">किन सदस्यों को दिखे? (टिक कीजिए)</label>
          <div className="max-h-44 space-y-1 overflow-y-auto rounded-md border-2 border-gold-dark/40 bg-parchment-light p-2">
            {people.length === 0 && <p className="p-2 text-sm text-[#6B4A2E]">आपके परिवार में अभी कोई और सदस्य नहीं है।</p>}
            {people.map((p) => (
              <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 hover:bg-parchment-deep/50">
                <input type="checkbox" checked={memberIds.includes(p.id)} onChange={() => toggle(p.id)} className="size-4 accent-[#7A1224]" />
                <span className="text-sm font-semibold text-ink">{p.name}</span>
                {p.role === "owner" && <span className="text-[11px] text-[#8A6E4A]">(वृक्ष के एडमिन)</span>}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-[#8A6E4A]">सिर्फ़ टिक किए हुए लोग (और आप) देख पाएँगे — वृक्ष के एडमिन भी नहीं, जब तक आप उन्हें न चुनें।</p>
        </div>
      )}
    </div>
  );
}
