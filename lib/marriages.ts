import { SpouseRelation, TreeMember } from "@/types/familyTreeV2";

export interface MarriageEntry {
  spouse: TreeMember;
  order: number;
  status: "current" | "former";
}

/** All marriages of a member, in marriage order (1st, 2nd …). */
export function marriagesOf(
  memberId: number,
  members: TreeMember[],
  spouses: SpouseRelation[],
): MarriageEntry[] {
  return spouses
    .filter((r) => r.member_id === memberId)
    .sort((a, b) => (a.marriage_order ?? 1) - (b.marriage_order ?? 1) || a.id - b.id)
    .map((r) => ({
      spouse: members.find((m) => m.id === r.spouse_id) as TreeMember,
      order: r.marriage_order ?? 1,
      status: (r.status === "former" ? "former" : "current") as "current" | "former",
    }))
    .filter((e) => !!e.spouse);
}

const ORD = ["पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ"];
export const marriageOrdinal = (n: number) => `${ORD[n - 1] ?? n + "वाँ"} विवाह`;
