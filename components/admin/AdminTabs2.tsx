"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Trash2, Plus, Upload, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { adminApi, errText } from "@/lib/api/adminClient";
import { formatDuration, type PlanItem, type PlanKind } from "@/lib/plans";
import { Spinner } from "./AdminTabs1";

const inr = (n: number) => `₹${Number(n).toLocaleString("en-IN")}`;
const date = (d: string) => new Date(d).toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" });

/* ───────── प्लान व कीमतें ───────── */
const KINDS: { id: PlanKind; label: string; hint: string; needDuration: boolean }[] = [
  { id: "registration", label: "रजिस्ट्रेशन / सदस्यता", hint: "नया वृक्ष बनाते समय दिखने वाले भुगतान प्लान।", needDuration: false },
  { id: "kul_doc", label: "कुल रत्न — जनरेट डॉक्यूमेंट", hint: "समय के हिसाब से कीमत, जैसे 30 मिनट — ₹100, 1 घंटा — ₹6000।", needDuration: true },
  { id: "dna", label: "डीएनए खोज", hint: "डीएनए जाँच के स्तर और उनकी कीमतें।", needDuration: false },
];
const UNITS = [["मिनट", 1], ["घंटे", 60], ["दिन", 1440], ["महीने", 43200], ["वर्ष", 525600]] as const;

function splitDuration(min: number | null) {
  if (!min) return { v: "", u: 60 };
  for (const [, m] of [...UNITS].reverse()) if (min % m === 0) return { v: String(min / m), u: m };
  return { v: String(min), u: 1 };
}

export function PlansTab() {
  const [kind, setKind] = useState<PlanKind>("kul_doc");
  const k = KINDS.find((x) => x.id === kind)!;
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["adminPlans", kind],
    queryFn: async () => (await adminApi.get("/admin/plans", { params: { kind } })).data.data as PlanItem[],
  });
  const [editing, setEditing] = useState<PlanItem | "new" | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["adminPlans", kind] });
  const toggle = useMutation({
    mutationFn: (p: PlanItem) => adminApi.patch(`/admin/plans/${p.id}`, { active: !p.active }),
    onSuccess: refresh,
    onError: (e) => toast.error(errText(e)),
  });
  const del = useMutation({
    mutationFn: (id: number) => adminApi.delete(`/admin/plans/${id}`),
    onSuccess: () => { toast.success("प्लान हटा दिया गया।"); refresh(); },
    onError: (e) => toast.error(errText(e)),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {KINDS.map((x) => (
          <button key={x.id} onClick={() => { setKind(x.id); setEditing(null); }} className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${kind === x.id ? "border-maroon bg-maroon text-gold-light" : "border-gold-dark/50 text-maroon"}`}>
            {x.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-[#5A3D26]">{k.hint} <b>कीमत सर्वर पर यहीं से तय होती है</b> — उपयोगकर्ता बदल नहीं सकता। बदली हुई कीमत सिर्फ़ नए ऑर्डर पर लागू होती है।</p>

      {isLoading ? <Spinner /> : (
        <div className="space-y-3">
          {!data?.length && <p className="rounded-md border-2 border-dashed border-gold-dark/50 p-6 text-center text-[#6B4A2E]">अभी कोई प्लान नहीं है। नीचे “नया प्लान जोड़िए” दबाइए।</p>}
          {data?.map((p) => (
            <div key={p.id} className={`flex flex-wrap items-center gap-3 rounded-md border-2 p-4 ${p.active ? "border-gold-dark/50 bg-parchment" : "border-dashed border-gold-dark/40 bg-parchment/40 opacity-70"}`}>
              <div className="min-w-[200px] flex-1">
                <p className="font-bold text-ink">{p.title} {!p.active && <span className="ml-2 rounded bg-gray-500 px-1.5 py-0.5 text-[10px] text-white">बंद</span>}</p>
                {p.description && <p className="text-sm text-[#6B4A2E]">{p.description}</p>}
                {p.features && p.features.length > 0 && (
                  <ul className="mt-1 list-disc pl-5 text-sm text-[#3A2214]">{p.features.map((f, i) => <li key={i}>{f}</li>)}</ul>
                )}
              </div>
              <div className="text-right">
                <p className="font-display text-2xl text-maroon">{inr(p.amount)}</p>
                {p.duration_minutes ? <p className="text-xs text-[#6B4A2E]">{formatDuration(p.duration_minutes)}</p> : null}
              </div>
              <div className="flex gap-2">
                <button title={p.active ? "बंद कीजिए" : "चालू कीजिए"} onClick={() => toggle.mutate(p)} className="rounded border-2 border-gold-dark/60 p-2 text-maroon">
                  {p.active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                </button>
                <button title="बदलिए" onClick={() => setEditing(p)} className="rounded border-2 border-gold-dark/60 p-2 text-maroon"><Pencil className="size-4" /></button>
                <button title="हटाइए" onClick={() => window.confirm(`“${p.title}” हटाना है?`) && del.mutate(p.id)} className="rounded border-2 border-red-300 p-2 text-red-700"><Trash2 className="size-4" /></button>
              </div>
            </div>
          ))}
          <button onClick={() => setEditing("new")} className="vs-btn"><Plus className="size-4" /> नया प्लान जोड़िए</button>
        </div>
      )}

      {editing && (
        <PlanForm
          key={editing === "new" ? "new" : editing.id}
          kind={kind}
          needDuration={k.needDuration}
          plan={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); refresh(); }}
        />
      )}
    </div>
  );
}

function PlanForm({ kind, needDuration, plan, onClose, onSaved }: { kind: PlanKind; needDuration: boolean; plan: PlanItem | null; onClose: () => void; onSaved: () => void }) {
  const d0 = splitDuration(plan?.duration_minutes ?? null);
  const [title, setTitle] = useState(plan?.title ?? "");
  const [description, setDescription] = useState(plan?.description ?? "");
  const [amount, setAmount] = useState(plan ? String(plan.amount) : "");
  const [dv, setDv] = useState(d0.v);
  const [du, setDu] = useState(d0.u);
  const [order, setOrder] = useState(String(plan?.sort_order ?? 0));
  const [points, setPoints] = useState((plan?.features ?? []).join("\n"));
  const save = useMutation({
    mutationFn: async () => {
      const body = {
        kind,
        title,
        description,
        amount: Number(amount),
        duration_minutes: dv ? Math.round(Number(dv) * du) : null,
        sort_order: Number(order) || 0,
        features: points.split("\n").map((x) => x.trim()).filter(Boolean),
      };
      return plan ? adminApi.patch(`/admin/plans/${plan.id}`, body) : adminApi.post("/admin/plans", body);
    },
    onSuccess: () => { toast.success("प्लान सहेजा गया।"); onSaved(); },
    onError: (e) => toast.error(errText(e)),
  });
  const ok = title.trim() && Number(amount) >= 1 && (!needDuration || Number(dv) > 0);
  return (
    <div className="space-y-3 rounded-md border-2 border-maroon/60 bg-white/60 p-4">
      <h3 className="font-display text-xl text-maroon">{plan ? "प्लान बदलिए" : "नया प्लान"}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-bold text-maroon">नाम
          <input className="vs-input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={kind === "kul_doc" ? "जैसे: 30 मिनट का प्लान" : "प्लान का नाम"} />
        </label>
        <label className="text-sm font-bold text-maroon">कीमत (₹)
          <input className="vs-input mt-1" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <label className="text-sm font-bold text-maroon">अवधि {needDuration ? "" : "(वैकल्पिक)"}
          <div className="mt-1 flex gap-2">
            <input className="vs-input" type="number" min={1} value={dv} onChange={(e) => setDv(e.target.value)} placeholder="जैसे 30" />
            <select className="vs-input !w-36" value={du} onChange={(e) => setDu(Number(e.target.value))}>
              {UNITS.map(([l, m]) => <option key={l} value={m}>{l}</option>)}
            </select>
          </div>
        </label>
        <label className="text-sm font-bold text-maroon">क्रम (छोटा पहले दिखेगा)
          <input className="vs-input mt-1" type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
        </label>
      </div>
      <label className="block text-sm font-bold text-maroon">विवरण (वैकल्पिक)
        <textarea className="vs-input mt-1 min-h-[64px] py-3" value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <label className="block text-sm font-bold text-maroon">इस प्लान में क्या-क्या मिलेगा (पॉइंट्स — हर लाइन में एक)
        <textarea className="vs-input mt-1 min-h-[110px] py-3" value={points} onChange={(e) => setPoints(e.target.value)} placeholder={"असीमित परिवार-सदस्य\nचित्र व यादें\nसुरक्षित व निजी डेटा"} />
      </label>
      <div className="flex gap-3">
        <button disabled={!ok || save.isPending} onClick={() => save.mutate()} className="vs-btn">{save.isPending && <Loader2 className="size-4 animate-spin" />} सहेजिए</button>
        <button onClick={onClose} className="rounded-md border-2 border-gold-dark/60 px-5 py-2 font-bold text-maroon">रद्द</button>
      </div>
    </div>
  );
}

/* ───────── डीएनए ऑर्डर ───────── */
const DNA_STATUS: [string, string][] = [
  ["payment_done", "भुगतान हुआ"],
  ["kit_sent", "किट भेजी गई"],
  ["sample_received", "सैंपल मिला"],
  ["processing", "जाँच जारी"],
  ["report_ready", "रिपोर्ट तैयार"],
];

export function DnaOrdersTab() {
  const qc = useQueryClient();
  const [paidOnly, setPaidOnly] = useState(true);
  const { data, isLoading } = useQuery({
    queryKey: ["adminDna", paidOnly],
    queryFn: async () => (await adminApi.get("/admin/dna-orders", { params: { paid: paidOnly ? 1 : 0 } })).data.data as any[],
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["adminDna"] }); qc.invalidateQueries({ queryKey: ["adminStats"] }); };
  const setStatus = useMutation({
    mutationFn: (v: { id: number; order_status: string }) => adminApi.patch(`/admin/dna-orders/${v.id}`, { order_status: v.order_status }),
    onSuccess: () => { toast.success("स्थिति बदली।"); refresh(); },
    onError: (e) => toast.error(errText(e)),
  });
  const upload = useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) => {
      const f = new FormData();
      f.append("order_id", String(id));
      f.append("report", file);
      return adminApi.post("/payment/dna/admin/upload-report", f, { headers: { "Content-Type": "multipart/form-data" } });
    },
    onSuccess: () => { toast.success("रिपोर्ट अपलोड हो गई।"); refresh(); },
    onError: (e) => toast.error(errText(e)),
  });
  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm font-bold text-maroon">
        <input type="checkbox" className="size-4 accent-[#7A1224]" checked={paidOnly} onChange={(e) => setPaidOnly(e.target.checked)} /> सिर्फ़ भुगतान हुए ऑर्डर
      </label>
      {isLoading ? <Spinner /> : !data?.length ? <p className="py-10 text-center text-[#6B4A2E]">कोई ऑर्डर नहीं।</p> : (
        <div className="space-y-3">
          {data.map((o) => (
            <div key={o.id} className="rounded-md border-2 border-gold-dark/50 bg-parchment p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-ink">#{o.id} · {o.name} · {o.mobile}</p>
                  <p className="text-sm text-[#6B4A2E]">{o.plan_title || o.dna_level} {o.amount ? `· ${inr(o.amount)}` : ""} · {o.collection_method === "center" ? "सेंटर पर" : "घर से सैंपल"} · {date(o.created_at)}</p>
                  <p className="text-sm text-[#6B4A2E]">{[o.address, o.city, o.zip].filter(Boolean).join(", ")}{o.email ? ` · ${o.email}` : ""}</p>
                </div>
                <span className={`rounded px-2 py-0.5 text-xs font-bold text-white ${o.payment_status === "paid" ? "bg-green-700" : "bg-gray-500"}`}>{o.payment_status === "paid" ? "भुगतान हुआ" : "भुगतान बाकी"}</span>
              </div>
              {o.payment_status === "paid" && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <select className="vs-input !w-48" value={o.order_status} onChange={(e) => setStatus.mutate({ id: o.id, order_status: e.target.value })}>
                    {DNA_STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    {!DNA_STATUS.some(([v]) => v === o.order_status) && <option value={o.order_status}>{o.order_status}</option>}
                  </select>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded border-2 border-gold-dark/60 px-3 py-2 text-sm font-bold text-maroon">
                    <Upload className="size-4" /> {o.report_pdf ? "रिपोर्ट बदलिए" : "रिपोर्ट (PDF) अपलोड"}
                    <input type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload.mutate({ id: o.id, file: f }); e.target.value = ""; }} />
                  </label>
                  {o.report_pdf && <a href={o.report_pdf} target="_blank" className="text-sm font-bold text-maroon underline">रिपोर्ट देखिए</a>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────── कुल रत्न अनुरोध ───────── */
export function KulDocsTab() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["adminKulDocs"],
    queryFn: async () => (await adminApi.get("/admin/kul-docs")).data.data as any[],
  });
  const set = useMutation({
    mutationFn: (v: { id: number; status: string; note?: string }) => adminApi.patch(`/admin/kul-docs/${v.id}`, v),
    onSuccess: () => { toast.success("अपडेट हो गया।"); qc.invalidateQueries({ queryKey: ["adminKulDocs"] }); qc.invalidateQueries({ queryKey: ["adminStats"] }); },
    onError: (e) => toast.error(errText(e)),
  });
  if (isLoading) return <Spinner />;
  if (!data?.length) return <p className="py-10 text-center text-[#6B4A2E]">अभी कोई भुगतान किया हुआ अनुरोध नहीं है।</p>;
  return (
    <div className="space-y-3">
      {data.map((r) => (
        <div key={r.id} className="rounded-md border-2 border-gold-dark/50 bg-parchment p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-bold text-ink">{r.name}</p>
              <p className="text-sm text-[#6B4A2E]">{r.plan_title} ({formatDuration(r.duration_minutes)}) · {inr(r.amount)} · {date(r.created_at)}</p>
              <p className="text-xs text-[#8A6E4A]">अनुरोधकर्ता: {r.user_name} · {r.mobile_number}</p>
            </div>
            <span className={`rounded px-2 py-0.5 text-xs font-bold text-white ${r.status === "done" ? "bg-green-700" : r.status === "rejected" ? "bg-red-600" : "bg-amber-600"}`}>
              {r.status === "done" ? "पूरा" : r.status === "rejected" ? "अस्वीकृत" : "नया"}
            </span>
          </div>
          <p className="mt-3 whitespace-pre-wrap rounded bg-white/60 p-3 text-sm text-ink">{r.about}</p>
          {r.admin_note && <p className="mt-2 text-xs text-[#6B4A2E]">नोट: {r.admin_note}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {r.status !== "done" && <button onClick={() => set.mutate({ id: r.id, status: "done" })} className="rounded bg-green-700 px-3 py-1.5 text-sm font-bold text-white">पूरा हुआ</button>}
            {r.status !== "rejected" && <button onClick={() => { const n = window.prompt("अस्वीकार का कारण"); if (n !== null) set.mutate({ id: r.id, status: "rejected", note: n }); }} className="rounded border-2 border-red-600 px-3 py-1.5 text-sm font-bold text-red-700">अस्वीकार</button>}
            {r.status !== "new" && <button onClick={() => set.mutate({ id: r.id, status: "new" })} className="rounded border-2 border-gold-dark/60 px-3 py-1.5 text-sm font-bold text-maroon">फिर से नया करें</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
