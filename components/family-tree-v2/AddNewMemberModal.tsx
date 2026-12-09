"use client";

import React, { useState } from "react";
import { Loader2, Baby, Heart } from "lucide-react";
import { FarmaanModal } from "@/components/vansham/FarmaanModal";
import { useAddChild, useAddSpouse } from "@/hooks/api/useFamilyTree";
import { SpouseRelation, TreeMember } from "@/types/familyTreeV2";
import { marriageOrdinal, marriagesOf } from "@/lib/marriages";

/** Farmaan-style "add someone new" popup — opened from the golden + buds on the tree. */
export function AddNewMemberModal({
  members,
  spouses,
  defaultMemberId,
  defaultRelation = "child",
  onClose,
}: {
  members: TreeMember[];
  spouses: SpouseRelation[];
  defaultMemberId: number | null;
  defaultRelation?: "child" | "spouse";
  onClose: () => void;
}) {
  const addChild = useAddChild();
  const addSpouse = useAddSpouse();
  const [relation, setRelation] = useState<"child" | "spouse">(defaultRelation);
  const [memberId, setMemberId] = useState<number>(
    defaultMemberId ?? members[members.length - 1]?.id ?? 0,
  );
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [otherParent, setOtherParent] = useState<number | "">("");
  const [former, setFormer] = useState(false);
  const marriages = marriagesOf(memberId, members, spouses);
  // one spouse → that one is the obvious other parent; several → the user must pick
  const effectiveOther: number | "" = otherParent !== "" ? otherParent : marriages.length === 1 ? marriages[0].spouse.id : "";
  const needsPick = relation === "child" && marriages.length >= 2 && effectiveOther === "";
  const pending = addChild.isPending || addSpouse.isPending;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !memberId || needsPick) return;
    if (relation === "child") {
      await addChild.mutateAsync({
        parent_id: memberId,
        other_parent_id: effectiveOther === "" ? null : effectiveOther,
        full_name: name.trim(),
        gender,
        about: about.trim() || undefined,
      });
    } else {
      await addSpouse.mutateAsync({
        member_id: memberId,
        full_name: name.trim(),
        gender,
        about: about.trim() || undefined,
        status: former ? "former" : "current",
      });
    }
    onClose();
  };

  const chip = (on: boolean) =>
    `flex flex-1 items-center justify-center gap-2 rounded-md border-2 px-3 py-2.5 text-[15px] font-bold transition ${
      on ? "border-gold bg-maroon text-parchment-light" : "border-gold-dark/50 bg-parchment-light text-maroon hover:bg-parchment"
    }`;

  return (
    <FarmaanModal onClose={onClose} maxWidth={500} label="नया सदस्य जोड़िए">
      <form onSubmit={submit} className="space-y-5">
        <div className="text-center">
          <h3 className="font-display text-2xl text-maroon">नई कोंपल — नया सदस्य</h3>
          <p className="mt-1 text-sm text-[#5A3D26]">वृक्ष की किसी शाखा में नया नाम जोड़िए।</p>
        </div>
        <div className="flex gap-3">
          <button type="button" className={chip(relation === "child")} onClick={() => setRelation("child")}>
            <Baby className="size-4" /> संतान
          </button>
          <button type="button" className={chip(relation === "spouse")} onClick={() => setRelation("spouse")}>
            <Heart className="size-4" /> {marriages.length > 0 ? "अगला विवाह" : "जीवनसाथी"}
          </button>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-bold text-maroon">
            {relation === "child" ? "किसकी संतान?" : "किसका जीवनसाथी?"}
          </label>
          <select
            value={memberId}
            onChange={(e) => {
              setMemberId(Number(e.target.value));
              setOtherParent("");
            }}
            className="vs-input"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.full_name} (पीढ़ी {m.level})
              </option>
            ))}
          </select>
        </div>
        {relation === "child" && marriages.length > 0 && (
          <div>
            <label className="mb-1.5 block text-sm font-bold text-maroon">
              दूसरे अभिभावक कौन हैं?
            </label>
            <select
              value={effectiveOther}
              onChange={(e) => setOtherParent(e.target.value === "" ? "" : Number(e.target.value))}
              className="vs-input"
              required={marriages.length >= 2}
            >
              {marriages.length >= 2 && <option value="">— चुनिए —</option>}
              {marriages.length < 2 && <option value="">अज्ञात / एकल अभिभावक</option>}
              {marriages.map((mr) => (
                <option key={mr.spouse.id} value={mr.spouse.id}>
                  {mr.spouse.full_name} ({marriageOrdinal(mr.order)}
                  {mr.status === "former" ? " · पूर्व" : ""})
                </option>
              ))}
            </select>
            {marriages.length >= 2 && (
              <p className="mt-1 text-xs text-[#6B4A2E]">संतान उसी जीवनसाथी के नीचे दिखेगी जिसे आप चुनेंगे।</p>
            )}
          </div>
        )}
        {relation === "spouse" && marriages.length > 0 && (
          <div className="rounded-md border border-gold-dark/40 bg-parchment p-3 text-sm text-[#3A2214]">
            इनके पहले से {marriages.length} जीवनसाथी हैं — यह <b className="text-maroon">{marriageOrdinal(marriages.length + 1)}</b> जुड़ेगा।
            <label className="mt-2 flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={former} onChange={(e) => setFormer(e.target.checked)} />
              यह पूर्व (पुराना) विवाह है
            </label>
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-sm font-bold text-maroon">पूरा नाम</label>
          <input
            className="vs-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="जैसे: रामलाल शर्मा"
            required
            autoFocus
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-bold text-maroon">
            परिचय / विवरण <span className="font-normal text-[#6B4A2E]">(वैकल्पिक)</span>
          </label>
          <textarea
            className="vs-input min-h-[84px] resize-y py-3"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="जैसे: जन्म-स्थान, पेशा, स्वभाव, ख़ास यादें…"
            maxLength={1000}
          />
        </div>
        <div className="flex gap-3">
          <button type="button" className={chip(gender === "male")} onClick={() => setGender("male")}>
            पुरुष
          </button>
          <button type="button" className={chip(gender === "female")} onClick={() => setGender("female")}>
            स्त्री
          </button>
        </div>
        <button type="submit" disabled={pending || !name.trim() || needsPick} className="vs-btn w-full">
          {pending ? <Loader2 className="size-5 animate-spin" /> : "वृक्ष में जोड़िए"}
        </button>
      </form>
    </FarmaanModal>
  );
}
