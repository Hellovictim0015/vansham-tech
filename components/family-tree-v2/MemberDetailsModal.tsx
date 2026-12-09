"use client";

import React, { useEffect, useState } from "react";
import { Baby, Heart, Crown, Users, GitBranch, FileText, Pencil } from "lucide-react";
import { FarmaanModal } from "@/components/vansham/FarmaanModal";
import { MemberProfileDialog } from "@/components/family-tree-v2/MemberProfileDialog";
import { useUpdateMarriage } from "@/hooks/api/useFamilyTree";
import { marriageOrdinal, marriagesOf } from "@/lib/marriages";
import { SpouseRelation, TreeMember } from "@/types/familyTreeV2";

/** Click any person (chart or tree) → everything about them: who they are, how they connect, their family. */
export function MemberDetailsModal({
  memberId,
  members,
  spouses,
  onClose,
  onSelect,
  onAdd,
}: {
  memberId: number;
  members: TreeMember[];
  spouses: SpouseRelation[];
  onClose: () => void;
  onSelect: (id: number) => void;
  onAdd: (memberId: number, relation: "child" | "spouse") => void;
}) {
  const updateMarriage = useUpdateMarriage();
  const [editing, setEditing] = useState(false);
  // jumping to another person starts at the top
  useEffect(() => {
    document.querySelector(".vs-modal-body")?.scrollTo({ top: 0 });
  }, [memberId]);
  const byId = (id: number | null | undefined) => members.find((m) => m.id === id);
  const m = byId(memberId);
  if (!m) return null;

  const isMale = m.gender?.toLowerCase() === "male";
  const isSpouseRole = m.role === "SPOUSE";
  const marriages = marriagesOf(m.id, members, spouses);

  // who is this person's partner-of-origin (for someone who married in)
  const partnerRow = isSpouseRole ? spouses.find((r) => r.spouse_id === m.id) : undefined;
  const partner = byId(partnerRow?.member_id);
  const partnerOrder = partner
    ? marriagesOf(partner.id, members, spouses).find((e) => e.spouse.id === m.id)
    : undefined;

  const father = byId(m.parent_id);
  const otherParent = byId(m.other_parent_id);

  // lineage: root → … → parent (a spouse follows their partner's line)
  const lineage: TreeMember[] = [];
  const startFrom = isSpouseRole ? partner : father;
  for (let cur = startFrom, guard = 0; cur && guard < 50; guard++) {
    lineage.unshift(cur);
    cur = byId(cur.parent_id);
  }

  const children = members.filter(
    (c) => c.role !== "SPOUSE" && (c.parent_id === m.id || c.other_parent_id === m.id),
  );
  const childrenOf = (spouseId: number | null) =>
    children.filter((c) => {
      const other = c.parent_id === m.id ? c.other_parent_id : c.parent_id;
      return (other ?? null) === spouseId;
    });
  const known = new Set(marriages.map((e) => e.spouse.id));
  const otherKids = children.filter((c) => {
    const other = c.parent_id === m.id ? c.other_parent_id : c.parent_id;
    return !other || !known.has(other);
  });

  const siblings = m.parent_id
    ? members.filter((x) => x.id !== m.id && x.role !== "SPOUSE" && x.parent_id === m.parent_id)
    : [];
  const full = siblings.filter((x) => (x.other_parent_id ?? null) === (m.other_parent_id ?? null));
  const half = siblings.filter((x) => (x.other_parent_id ?? null) !== (m.other_parent_id ?? null));

  const roleLabel =
    m.role === "ROOT" ? "मूल पुरुष / स्त्री" : isSpouseRole ? (isMale ? "जीवनसाथी (पति)" : "जीवनसाथी (पत्नी)") : "परिवार सदस्य";

  let connection = "";
  if (m.role === "ROOT") connection = "इस वंश-वृक्ष के मूल सदस्य — यहीं से वृक्ष शुरू होता है।";
  else if (isSpouseRole && partner)
    connection = `${partner.full_name} ${isMale ? "के पति" : "की पत्नी"}${
      partnerOrder && (marriagesOf(partner.id, members, spouses).length > 1) ? ` (${marriageOrdinal(partnerOrder.order)})` : ""
    }${partnerOrder?.status === "former" ? " — पूर्व विवाह" : ""}।`;
  else if (father)
    connection = `${father.full_name}${otherParent ? ` व ${otherParent.full_name}` : ""} ${isMale ? "के पुत्र" : "की संतान"}।`;

  const Chip = ({ p, note }: { p: TreeMember; note?: string }) => (
    <button
      type="button"
      onClick={() => onSelect(p.id)}
      className="inline-flex items-center gap-2 rounded-full border border-gold-dark/50 bg-parchment-light px-3 py-1.5 text-left text-[13px] font-bold text-maroon transition hover:-translate-y-0.5 hover:bg-gold-light/60"
    >
      <span className="flex size-6 items-center justify-center rounded-full bg-maroon font-display text-[12px] text-gold-light">
        {p.full_name.charAt(0)}
      </span>
      <span>
        {p.full_name}
        {note && <span className="ml-1 text-[11px] font-semibold text-[#6B4A2E]">· {note}</span>}
      </span>
    </button>
  );

  const Section = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
    <section className="space-y-2.5">
      <h4 className="flex items-center gap-2 border-b border-gold-dark/30 pb-1.5 font-display text-lg text-maroon">
        {icon} {title}
      </h4>
      {children}
    </section>
  );
  const none = <p className="text-sm text-[#8A6E4A]">—</p>;

  return (
    <>
      {!editing && (
      <FarmaanModal onClose={onClose} maxWidth={660} label={m.full_name}>
        <div className="space-y-6">
          {/* header */}
          <div className="flex items-center gap-4">
            <div
              className="relative flex size-20 shrink-0 items-center justify-center rounded-full border-4 border-double border-maroon font-display text-3xl text-maroon-deep"
              style={{ background: "radial-gradient(circle at 35% 30%,#F8E3A0,#D4A843 60%,#A8751A)" }}
            >
              {m.full_name.charAt(0)}
              {m.role === "ROOT" && <Crown className="absolute -bottom-1 -right-1 size-6 rounded-full bg-maroon p-1 text-gold-light" />}
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-2xl leading-tight text-maroon sm:text-3xl">{m.full_name}</h3>
              <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full border border-gold-dark/50 bg-parchment px-2.5 py-0.5 text-maroon">{roleLabel}</span>
                <span className="rounded-full border border-gold-dark/50 bg-parchment px-2.5 py-0.5 text-maroon">{isMale ? "पुरुष" : "स्त्री"}</span>
                <span className="rounded-full border border-gold-dark/50 bg-parchment px-2.5 py-0.5 text-maroon">पीढ़ी {m.level}</span>
              </div>
            </div>
          </div>

          {/* about */}
          <Section icon={<FileText className="size-4" />} title="परिचय">
            {m.about ? (
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-[#3A2214]">{m.about}</p>
            ) : (
              <p className="text-sm text-[#8A6E4A]">अभी कोई परिचय नहीं लिखा गया है।</p>
            )}
          </Section>

          {/* connection */}
          <Section icon={<GitBranch className="size-4" />} title="वृक्ष से जुड़ाव">
            <p className="text-[15px] font-semibold text-[#3A2214]">{connection || "—"}</p>
            {lineage.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-bold tracking-wide text-[#8A5A1A]">वंश-परंपरा (मूल से यहाँ तक)</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {lineage.map((p) => (
                    <React.Fragment key={p.id}>
                      <Chip p={p} />
                      <span className="text-gold-dark">→</span>
                    </React.Fragment>
                  ))}
                  <span className="rounded-full bg-maroon px-3 py-1.5 text-[13px] font-bold text-gold-light">{m.full_name}</span>
                </div>
              </div>
            )}
            {!isSpouseRole && (father || otherParent) && (
              <div className="flex flex-wrap gap-2">
                {father && <Chip p={father} note={byId(father.id)?.gender?.toLowerCase() === "male" ? "पिता" : "माता"} />}
                {otherParent && <Chip p={otherParent} note={otherParent.gender?.toLowerCase() === "male" ? "पिता" : "माता"} />}
              </div>
            )}
          </Section>

          {/* marriages */}
          <Section icon={<Heart className="size-4" />} title={`जीवनसाथी${marriages.length > 1 ? ` (${marriages.length} विवाह)` : ""}`}>
            {marriages.length === 0 ? none : (
              <ul className="space-y-2">
                {marriages.map((e) => {
                  const former = e.status === "former";
                  const kids = childrenOf(e.spouse.id);
                  return (
                    <li key={e.spouse.id} className="rounded-md border border-gold-dark/40 bg-parchment p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Chip p={e.spouse} />
                          <span className="text-xs font-bold text-[#6B4A2E]">
                            {marriageOrdinal(e.order)} · {former ? "पूर्व" : "वर्तमान"}
                          </span>
                        </div>
                        {!isSpouseRole && (
                          <button
                            type="button"
                            disabled={updateMarriage.isPending}
                            onClick={() => updateMarriage.mutate({ member_id: m.id, spouse_id: e.spouse.id, status: former ? "current" : "former" })}
                            className="rounded-full border border-gold-dark/50 px-3 py-1 text-xs font-bold text-maroon transition hover:bg-gold-light/60"
                          >
                            {former ? "वर्तमान करें" : "पूर्व करें"}
                          </button>
                        )}
                      </div>
                      {kids.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[#8A5A1A]">इस विवाह की संतान:</span>
                          {kids.map((c) => <Chip key={c.id} p={c} />)}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>

          {/* children without a known other parent */}
          {(otherKids.length > 0 || marriages.length === 0) && (
            <Section icon={<Baby className="size-4" />} title="संतान">
              {otherKids.length === 0 ? none : (
                <div className="flex flex-wrap gap-2">{otherKids.map((c) => <Chip key={c.id} p={c} />)}</div>
              )}
            </Section>
          )}

          {/* siblings */}
          {siblings.length > 0 && (
            <Section icon={<Users className="size-4" />} title="भाई-बहन">
              {full.length > 0 && (
                <div className="flex flex-wrap gap-2">{full.map((s) => <Chip key={s.id} p={s} />)}</div>
              )}
              {half.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-bold text-[#8A5A1A]">सौतेले / अर्ध भाई-बहन (दूसरे विवाह से)</p>
                  <div className="flex flex-wrap gap-2">{half.map((s) => <Chip key={s.id} p={s} />)}</div>
                </div>
              )}
            </Section>
          )}

          <p className="text-xs text-[#8A6E4A]">
            वृक्ष में जोड़ा गया: {m.created_at ? new Date(m.created_at).toLocaleDateString("hi-IN") : "—"}
          </p>

          {/* actions */}
          <div className="flex flex-wrap gap-3 border-t border-gold-dark/30 pt-4">
            <button className="vs-btn !min-h-[44px] !px-5 !text-[15px]" onClick={() => onAdd(m.id, "child")}>
              <Baby className="size-4" /> संतान जोड़िए
            </button>
            {!isSpouseRole && (
              <button className="vs-btn vs-btn-ghost !min-h-[44px] !px-5 !text-[15px]" onClick={() => onAdd(m.id, "spouse")}>
                <Heart className="size-4" /> {marriages.length > 0 ? "अगला विवाह जोड़िए" : "जीवनसाथी जोड़िए"}
              </button>
            )}
            <button className="vs-btn vs-btn-ghost !min-h-[44px] !px-5 !text-[15px]" onClick={() => setEditing(true)}>
              <Pencil className="size-4" /> पूरा प्रोफ़ाइल
            </button>
          </div>
        </div>
      </FarmaanModal>
      )}
      <MemberProfileDialog isOpen={editing} onClose={() => setEditing(false)} member={m} />
    </>
  );
}
