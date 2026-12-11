"use client";

import React, { useMemo, useState } from "react";
import {
  FileText,
  Plus,
  Globe2,
  Users,
  Lock,
  Share2,
  Trash2,
  Settings2,
  Loader2,
  Eye,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";
import { useT } from "@/providers/I18nProvider";
import { PageHeader, Panel } from "@/components/vansham/PageHeader";
import { FarmaanModal } from "@/components/vansham/FarmaanModal";
import {
  useDocuments,
  useDocPeople,
  useUploadDocument,
  useUpdateDocAccess,
  useDeleteDocument,
} from "@/hooks/api/useDocuments";
import { documentsService, type DocumentItem, type DocVisibility } from "@/services/api/documents.service";

const VIS_LABEL: Record<DocVisibility, string> = {
  public: "सार्वजनिक — पूरे परिवार को दिखे",
  selected: "चुने हुए सदस्यों के लिए (सिर्फ़ वही देखें)",
  private: "निजी — पासवर्ड से सुरक्षित",
};

type Tab = "family" | "mine" | "selected" | "shared";

export default function DocumentsPage() {
  const t = useT();
  const { data: docs, isLoading } = useDocuments();
  const del = useDeleteDocument();
  const [tab, setTab] = useState<Tab>("family");
  const [showAdd, setShowAdd] = useState(false);
  const [accessFor, setAccessFor] = useState<DocumentItem | null>(null);
  const [unlock, setUnlock] = useState<DocumentItem | null>(null);

  const groups = useMemo(() => {
    const d = docs ?? [];
    return {
      family: d.filter((x) => x.relation === "public"),
      mine: d.filter((x) => x.relation === "mine"),
      selected: d.filter((x) => x.relation === "selected"),
      shared: d.filter((x) => x.relation === "shared"),
    };
  }, [docs]);

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "family", label: "परिवार के (सार्वजनिक)", icon: <Globe2 className="size-4" /> },
    { id: "mine", label: "मेरे दस्तावेज़", icon: <FileText className="size-4" /> },
    { id: "selected", label: "मेरे लिए चुने गए", icon: <Users className="size-4" /> },
    { id: "shared", label: "मुझसे साझा (निजी)", icon: <Share2 className="size-4" /> },
  ];
  const list = groups[tab];

  const openDoc = async (d: DocumentItem, password?: string) => {
    // open the tab first (popup blockers only allow this inside the click), fill it once the file arrives
    const w = window.open("", "_blank");
    try {
      const blob = await documentsService.open(d.id, password);
      const url = URL.createObjectURL(blob);
      if (w) w.location.href = url;
      else {
        const a = document.createElement("a");
        a.href = url;
        a.download = d.file_name || d.title;
        a.click();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      return true;
    } catch (e: any) {
      w?.close();
      let m = "दस्तावेज़ खुल नहीं सका।";
      const data = e?.response?.data;
      if (data instanceof Blob) {
        try {
          m = JSON.parse(await data.text()).message || m;
        } catch {}
      }
      toast.error(m);
      return false;
    }
  };

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8">
      <PageHeader
        icon={<FileText className="size-7" />}
        title={t("nav.documents")}
        sub="परिवार के ज़रूरी दस्तावेज़ सुरक्षित रखिए — तय कीजिए कि कौन देख सके।"
        action={
          <button onClick={() => setShowAdd(true)} className="vs-btn">
            <Plus className="size-4" /> दस्तावेज़ जोड़िए
          </button>
        }
      />

      <Panel delay={0.08}>
        <div className="mb-5 flex flex-wrap gap-2">
          {TABS.map((x) => (
            <button
              key={x.id}
              onClick={() => setTab(x.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition ${
                tab === x.id
                  ? "border-maroon bg-maroon text-gold-light"
                  : "border-gold-dark/50 bg-parchment text-maroon hover:bg-parchment-deep/60"
              }`}
            >
              {x.icon} {x.label} ({groups[x.id].length})
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="size-7 animate-spin text-maroon" />
          </div>
        ) : list.length === 0 ? (
          <p className="py-12 text-center text-[#6B4A2E]">
            {tab === "mine"
              ? "आपने अभी कोई दस्तावेज़ नहीं जोड़ा। ऊपर “दस्तावेज़ जोड़िए” दबाइए।"
              : "यहाँ अभी कुछ नहीं है।"}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {list.map((d) => (
              <div key={d.id} className="vs-card flex flex-col gap-3 rounded-md p-4">
                <div className="flex items-start gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-md border-2 border-gold-dark bg-parchment text-maroon">
                    {d.visibility === "private" ? (
                      <Lock className="size-6" />
                    ) : d.visibility === "selected" ? (
                      <Users className="size-6" />
                    ) : (
                      <Globe2 className="size-6" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-bold text-ink">{d.title}</p>
                    {d.description && <p className="text-sm text-[#6B4A2E]">{d.description}</p>}
                    <p className="mt-1 text-xs text-[#8A6E4A]">
                      {d.relation === "mine" ? "आपने जोड़ा" : `${d.uploader_name} ने जोड़ा`} ·{" "}
                      {new Date(d.created_at).toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    <span className="mt-1.5 inline-block rounded-full border border-gold-dark/50 bg-parchment px-2 py-0.5 text-[11px] font-bold text-maroon">
                      {d.visibility === "public" ? "सार्वजनिक" : d.visibility === "selected" ? "चुने हुए सदस्य" : "निजी"}
                      {d.relation === "mine" && d.visibility !== "public" && d.access_user_ids && d.access_user_ids.length > 0
                        ? ` · ${d.access_user_ids.length} के साथ साझा`
                        : ""}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {d.needs_password ? (
                    <button onClick={() => setUnlock(d)} className="vs-btn flex-1 !py-2 text-sm">
                      <KeyRound className="size-4" /> पासवर्ड से खोलिए
                    </button>
                  ) : (
                    <button onClick={() => openDoc(d)} className="vs-btn flex-1 !py-2 text-sm">
                      <Eye className="size-4" /> खोलिए
                    </button>
                  )}
                  {d.relation === "mine" && (
                    <>
                      <button onClick={() => setAccessFor(d)} className="vs-btn-ghost inline-flex items-center gap-1 px-3 py-2 text-sm font-bold">
                        <Settings2 className="size-4" /> पहुँच
                      </button>
                      <button
                        disabled={del.isPending}
                        onClick={() => window.confirm("यह दस्तावेज़ हमेशा के लिए हटाना है?") && del.mutate(d.id)}
                        className="inline-flex items-center gap-1 rounded-md border-2 border-red-300 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {showAdd && <UploadModal onClose={() => setShowAdd(false)} onDone={() => setTab("mine")} />}
      {accessFor && <AccessModal doc={accessFor} onClose={() => setAccessFor(null)} />}
      {unlock && <UnlockModal doc={unlock} onClose={() => setUnlock(null)} onOpen={openDoc} />}
    </div>
  );
}

/* ───────── who-can-see controls (shared by upload + "पहुँच") ───────── */

function AccessFields({
  visibility,
  setVisibility,
  password,
  setPassword,
  memberIds,
  setMemberIds,
  passwordOptional,
}: {
  visibility: DocVisibility;
  setVisibility: (v: DocVisibility) => void;
  password: string;
  setPassword: (v: string) => void;
  memberIds: number[];
  setMemberIds: (v: number[]) => void;
  passwordOptional?: boolean;
}) {
  const { data } = useDocPeople();
  const people = data?.people ?? [];
  const noTree = data && !data.hasTree;
  const [share, setShare] = useState(memberIds.length > 0);

  const toggle = (id: number) =>
    setMemberIds(memberIds.includes(id) ? memberIds.filter((x) => x !== id) : [...memberIds, id]);

  const PeopleList = (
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
  );

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1.5 block text-sm font-bold text-maroon">कौन देख सकता है?</label>
        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as DocVisibility)}
          className="vs-input"
        >
          {(Object.keys(VIS_LABEL) as DocVisibility[]).map((v) => (
            <option key={v} value={v} disabled={noTree && v !== "private"}>
              {VIS_LABEL[v]}
            </option>
          ))}
        </select>
        {noTree && <p className="mt-1 text-xs text-[#8A6E4A]">परिवार-वृक्ष से जुड़ने के बाद ही बाकी विकल्प चलेंगे।</p>}
      </div>

      {visibility === "public" && (
        <p className="rounded-md bg-parchment-deep/50 p-3 text-sm text-[#5A3D26]">
          आपके परिवार के सभी सदस्य और वृक्ष के निर्माता इसे देख पाएँगे।
        </p>
      )}

      {visibility === "selected" && (
        <div>
          <label className="mb-1.5 block text-sm font-bold text-maroon">किन सदस्यों को दिखे? (टिक कीजिए)</label>
          {PeopleList}
          <p className="mt-1 text-xs text-[#8A6E4A]">
            सिर्फ़ टिक किए हुए लोग (और आप) देख पाएँगे — वृक्ष के एडमिन भी नहीं, जब तक आप उन्हें न चुनें।
          </p>
        </div>
      )}

      {visibility === "private" && (
        <>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-maroon">
              पासवर्ड {passwordOptional ? "(बदलना हो तभी लिखिए)" : ""}
            </label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="कम से कम 4 अक्षर"
              className="vs-input"
              autoComplete="off"
            />
            <p className="mt-1 text-xs text-[#8A6E4A]">
              आप इसे बिना पासवर्ड खोल सकते हैं। जिनसे साझा करेंगे उन्हें यह पासवर्ड खुद बताना होगा।
            </p>
          </div>
          {!noTree && (
            <div>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-maroon">
                <input
                  type="checkbox"
                  checked={share}
                  onChange={(e) => {
                    setShare(e.target.checked);
                    if (!e.target.checked) setMemberIds([]);
                  }}
                  className="size-4 accent-[#7A1224]"
                />
                <Share2 className="size-4" /> मैं इसे साझा कर रहा/रही हूँ
              </label>
              {share && <div className="mt-2">{PeopleList}</div>}
              {share && (
                <p className="mt-1 text-xs text-[#8A6E4A]">
                  चुने हुए लोगों के “मुझसे साझा” में यह दिखेगा, पर वे पासवर्ड डालने के बाद ही खोल पाएँगे।
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function UploadModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const up = useUploadDocument();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [visibility, setVisibility] = useState<DocVisibility>("public");
  const [password, setPassword] = useState("");
  const [memberIds, setMemberIds] = useState<number[]>([]);

  const ok =
    title.trim() &&
    file &&
    (visibility !== "private" || password.length >= 4) &&
    (visibility !== "selected" || memberIds.length > 0);

  return (
    <FarmaanModal onClose={onClose} maxWidth={520} label="दस्तावेज़ जोड़िए">
      <h2 className="font-display text-2xl text-maroon">दस्तावेज़ जोड़िए</h2>
      <p className="mb-4 text-sm text-[#5A3D26]">PDF, JPG, PNG या WEBP — अधिकतम 5 MB।</p>
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!ok || !file) return;
          await up.mutateAsync({
            title: title.trim(),
            description: desc.trim(),
            file,
            visibility,
            password: visibility === "private" ? password : "",
            member_ids: visibility === "public" ? [] : memberIds,
          });
          onDone();
          onClose();
        }}
      >
        <div>
          <label className="mb-1.5 block text-sm font-bold text-maroon">शीर्षक</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="vs-input" placeholder="जैसे: पैतृक ज़मीन के कागज़" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-bold text-maroon">विवरण (वैकल्पिक)</label>
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} className="vs-input min-h-[70px] resize-y py-3" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-bold text-maroon">फ़ाइल</label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              if (f && f.size > 5 * 1024 * 1024) {
                toast.error("फ़ाइल 5 MB से बड़ी है।");
                e.target.value = "";
                setFile(null);
              } else setFile(f);
            }}
            className="vs-input !py-2"
          />
        </div>
        <AccessFields
          visibility={visibility}
          setVisibility={setVisibility}
          password={password}
          setPassword={setPassword}
          memberIds={memberIds}
          setMemberIds={setMemberIds}
        />
        <button type="submit" disabled={!ok || up.isPending} className="vs-btn w-full">
          {up.isPending && <Loader2 className="size-4 animate-spin" />} अपलोड कीजिए
        </button>
      </form>
    </FarmaanModal>
  );
}

function AccessModal({ doc, onClose }: { doc: DocumentItem; onClose: () => void }) {
  const upd = useUpdateDocAccess();
  const [visibility, setVisibility] = useState<DocVisibility>(doc.visibility);
  const [password, setPassword] = useState("");
  const [memberIds, setMemberIds] = useState<number[]>(doc.access_user_ids ?? []);
  const hadPassword = doc.visibility === "private";

  const ok =
    (visibility !== "private" || hadPassword || password.length >= 4) &&
    (visibility !== "selected" || memberIds.length > 0) &&
    (password === "" || password.length >= 4);

  return (
    <FarmaanModal onClose={onClose} maxWidth={520} label="पहुँच बदलिए">
      <h2 className="font-display text-2xl text-maroon">पहुँच बदलिए</h2>
      <p className="mb-4 break-words text-sm text-[#5A3D26]">“{doc.title}”</p>
      <div className="space-y-4">
        <AccessFields
          visibility={visibility}
          setVisibility={setVisibility}
          password={password}
          setPassword={setPassword}
          memberIds={memberIds}
          setMemberIds={setMemberIds}
          passwordOptional={hadPassword}
        />
        <button
          disabled={!ok || upd.isPending}
          onClick={async () => {
            await upd.mutateAsync({
              id: doc.id,
              visibility,
              password: visibility === "private" ? password : undefined,
              member_ids: visibility === "public" ? [] : memberIds,
            });
            onClose();
          }}
          className="vs-btn w-full"
        >
          {upd.isPending && <Loader2 className="size-4 animate-spin" />} सहेजिए
        </button>
      </div>
    </FarmaanModal>
  );
}

function UnlockModal({
  doc,
  onClose,
  onOpen,
}: {
  doc: DocumentItem;
  onClose: () => void;
  onOpen: (d: DocumentItem, password: string) => Promise<boolean>;
}) {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <FarmaanModal onClose={onClose} maxWidth={420} label="पासवर्ड डालिए">
      <h2 className="font-display text-2xl text-maroon">पासवर्ड डालिए</h2>
      <p className="mb-4 text-sm text-[#5A3D26]">
        “{doc.title}” को {doc.uploader_name} ने आपसे साझा किया है। खोलने के लिए उनसे पासवर्ड माँगिए।
      </p>
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!pw) return;
          setBusy(true);
          const ok = await onOpen(doc, pw);
          setBusy(false);
          if (ok) onClose();
        }}
      >
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          className="vs-input"
          placeholder="पासवर्ड"
          autoFocus
        />
        <button type="submit" disabled={!pw || busy} className="vs-btn w-full">
          {busy && <Loader2 className="size-4 animate-spin" />} खोलिए
        </button>
      </form>
    </FarmaanModal>
  );
}
