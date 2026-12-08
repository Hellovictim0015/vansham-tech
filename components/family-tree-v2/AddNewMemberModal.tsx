"use client";

import React, { useState } from "react";
import { Loader2, Baby, Heart } from "lucide-react";
import { FarmaanModal } from "@/components/vansham/FarmaanModal";
import { useAddChild, useAddSpouse } from "@/hooks/api/useFamilyTree";
import { TreeMember } from "@/types/familyTreeV2";

/** Farmaan-style "add someone new" popup — opened from the golden + buds on the tree. */
export function AddNewMemberModal({
  members,
  defaultMemberId,
  onClose,
}: {
  members: TreeMember[];
  defaultMemberId: number | null;
  onClose: () => void;
}) {
  const addChild = useAddChild();
  const addSpouse = useAddSpouse();
  const [relation, setRelation] = useState<"child" | "spouse">("child");
  const [memberId, setMemberId] = useState<number>(
    defaultMemberId ?? members[members.length - 1]?.id ?? 0,
  );
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const pending = addChild.isPending || addSpouse.isPending;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !memberId) return;
    if (relation === "child") {
      await addChild.mutateAsync({ parent_id: memberId, full_name: name.trim(), gender });
    } else {
      await addSpouse.mutateAsync({ member_id: memberId, full_name: name.trim(), gender });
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
            <Heart className="size-4" /> जीवनसाथी
          </button>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-bold text-maroon">
            {relation === "child" ? "किसकी संतान?" : "किसका जीवनसाथी?"}
          </label>
          <select
            value={memberId}
            onChange={(e) => setMemberId(Number(e.target.value))}
            className="vs-input"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.full_name} (पीढ़ी {m.level})
              </option>
            ))}
          </select>
        </div>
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
        <div className="flex gap-3">
          <button type="button" className={chip(gender === "male")} onClick={() => setGender("male")}>
            पुरुष
          </button>
          <button type="button" className={chip(gender === "female")} onClick={() => setGender("female")}>
            स्त्री
          </button>
        </div>
        <button type="submit" disabled={pending || !name.trim()} className="vs-btn w-full">
          {pending ? <Loader2 className="size-5 animate-spin" /> : "वृक्ष में जोड़िए"}
        </button>
      </form>
    </FarmaanModal>
  );
}
