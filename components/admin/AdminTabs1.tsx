"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Ban, CheckCircle2, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { adminApi, errText } from "@/lib/api/adminClient";

const inr = (n: number) => `₹${Number(n).toLocaleString("en-IN")}`;
const date = (d: string) => new Date(d).toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" });

export const Spinner = () => (
  <div className="flex justify-center py-12">
    <Loader2 className="size-7 animate-spin text-maroon" />
  </div>
);

/* ───────── आँकड़े ───────── */
export function StatsTab({ goto }: { goto: (t: string) => void }) {
  const { data, isLoading } = useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => (await adminApi.get("/admin/stats")).data as Record<string, number>,
    refetchInterval: 30_000,
  });
  if (isLoading || !data) return <Spinner />;
  const cards: { label: string; value: string | number; note?: string; to?: string; warn?: boolean }[] = [
    { label: "कुल रजिस्टर्ड उपयोगकर्ता", value: data.users },
    { label: "वृक्ष बनाने वाले (क्रिएटर)", value: data.creators },
    { label: "सदस्य (रेफ़रल से जुड़े)", value: data.members },
    { label: "खरीदारी कर चुके", value: data.purchased, note: "सदस्यता का भुगतान हुआ" },
    { label: "खरीदने वाले हैं (अभी भुगतान बाकी)", value: data.pending_purchase },
    { label: "ब्लॉक किए गए", value: data.blocked, to: "users" },
    { label: "फ़ोटो समीक्षा के इंतज़ार में", value: data.photos_pending, to: "photos", warn: data.photos_pending > 0 },
    { label: "डीएनए ऑर्डर (पूरे होने बाकी)", value: data.dna_open, note: `कुल भुगतान हुए: ${data.dna_paid}`, to: "dna", warn: data.dna_open > 0 },
    { label: "कुल रत्न दस्तावेज़ अनुरोध (बाकी)", value: data.kul_docs_open, note: `कुल भुगतान हुए: ${data.kul_docs_paid}`, to: "kul", warn: data.kul_docs_open > 0 },
    { label: "कुल वृक्ष", value: data.trees },
    { label: "वृक्षों में कुल सदस्य", value: data.family_members },
    { label: "यूनिवर्सल फ़ोटो (लाइव)", value: data.photos_universal },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <button
            key={c.label}
            onClick={() => c.to && goto(c.to)}
            className={`vs-card rounded-md p-4 text-left ${c.to ? "cursor-pointer hover:-translate-y-0.5" : "cursor-default"} transition ${c.warn ? "ring-2 ring-amber-500" : ""}`}
          >
            <p className="font-display text-4xl text-maroon">{c.value}</p>
            <p className="mt-1 text-sm font-bold text-ink">{c.label}</p>
            {c.note && <p className="text-xs text-[#6B4A2E]">{c.note}</p>}
          </button>
        ))}
      </div>
      <div>
        <h2 className="mb-3 font-display text-xl text-maroon">कमाई (भुगतान हो चुके ऑर्डर)</h2>
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            ["कुल", data.revenue],
            ["सदस्यता", data.revenue_registration],
            ["डीएनए", data.revenue_dna],
            ["कुल रत्न दस्तावेज़", data.revenue_kul_doc],
          ].map(([l, v]) => (
            <div key={l as string} className="rounded-md border-2 border-gold-dark/40 bg-parchment p-4">
              <p className="font-display text-3xl text-maroon">{inr(v as number)}</p>
              <p className="text-sm font-bold text-ink">{l}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────── उपयोगकर्ता व ब्लॉक ───────── */
const FILTERS = [
  ["all", "सभी"],
  ["creators", "क्रिएटर"],
  ["members", "सदस्य"],
  ["purchased", "खरीद चुके"],
  ["unpaid", "भुगतान बाकी"],
  ["blocked", "ब्लॉक किए गए"],
];

export function UsersTab() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const { data, isLoading } = useQuery({
    queryKey: ["adminUsers", q, filter],
    queryFn: async () => (await adminApi.get("/admin/users", { params: { q, filter } })).data.data as any[],
  });
  const block = useMutation({
    mutationFn: (v: { user_id: number; blocked: boolean; reason?: string }) => adminApi.post("/admin/users/block", v),
    onSuccess: (_r, v) => {
      toast.success(v.blocked ? "उपयोगकर्ता ब्लॉक हो गया।" : "ब्लॉक हटा दिया गया।");
      qc.invalidateQueries({ queryKey: ["adminUsers"] });
      qc.invalidateQueries({ queryKey: ["adminStats"] });
    },
    onError: (e) => toast.error(errText(e)),
  });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8A6E4A]" />
          <input className="vs-input !pl-9" placeholder="नाम या मोबाइल खोजिए" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(([id, l]) => (
            <button key={id} onClick={() => setFilter(id)} className={`rounded-full border-2 px-3 py-1 text-sm font-bold ${filter === id ? "border-maroon bg-maroon text-gold-light" : "border-gold-dark/50 text-maroon"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>
      {isLoading ? (
        <Spinner />
      ) : !data?.length ? (
        <p className="py-10 text-center text-[#6B4A2E]">कोई उपयोगकर्ता नहीं मिला।</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b-2 border-gold-dark/50 text-maroon">
              <tr><th className="p-2">नाम</th><th className="p-2">मोबाइल</th><th className="p-2">भूमिका</th><th className="p-2">भुगतान</th><th className="p-2">जुड़ा</th><th className="p-2" /></tr>
            </thead>
            <tbody>
              {data.map((u) => (
                <tr key={u.id} className={`border-b border-gold-dark/20 ${u.blocked ? "bg-red-50" : ""}`}>
                  <td className="p-2 font-bold">{u.name}{u.blocked ? <span className="ml-2 rounded bg-red-600 px-1.5 py-0.5 text-[10px] text-white">ब्लॉक</span> : null}</td>
                  <td className="p-2">{u.mobile_number}</td>
                  <td className="p-2">{u.trees > 0 ? "क्रिएटर" : u.referral_status ? "सदस्य" : "—"}</td>
                  <td className="p-2">{u.payment ? "हो चुका" : "बाकी"}</td>
                  <td className="p-2">{date(u.created_at)}</td>
                  <td className="p-2 text-right">
                    {u.blocked ? (
                      <button onClick={() => block.mutate({ user_id: u.id, blocked: false })} className="inline-flex items-center gap-1 rounded border-2 border-green-700 px-3 py-1 font-bold text-green-800">
                        <CheckCircle2 className="size-4" /> अनब्लॉक
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          const reason = window.prompt(`${u.name} को ब्लॉक करने का कारण (वैकल्पिक)`);
                          if (reason !== null) block.mutate({ user_id: u.id, blocked: true, reason });
                        }}
                        className="inline-flex items-center gap-1 rounded border-2 border-red-600 px-3 py-1 font-bold text-red-700"
                      >
                        <Ban className="size-4" /> ब्लॉक
                      </button>
                    )}
                    {u.blocked && u.blocked_reason && <p className="mt-1 text-xs text-red-700">{u.blocked_reason}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ───────── फ़ोटो समीक्षा ───────── */
export function PhotosTab() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<"pending" | "approved" | "removed">("pending");
  const { data, isLoading } = useQuery({
    queryKey: ["adminPhotos", status],
    queryFn: async () => (await adminApi.get("/admin/photos", { params: { status } })).data.data as any[],
  });
  const review = useMutation({
    mutationFn: (v: { id: number; decision: "approve" | "remove"; note?: string }) => adminApi.post("/admin/photos/review", v),
    onSuccess: () => {
      toast.success("हो गया।");
      qc.invalidateQueries({ queryKey: ["adminPhotos"] });
      qc.invalidateQueries({ queryKey: ["adminStats"] });
    },
    onError: (e) => toast.error(errText(e)),
  });
  const block = useMutation({
    mutationFn: (v: { user_id: number; reason: string }) => adminApi.post("/admin/users/block", { ...v, blocked: true }),
    onSuccess: () => { toast.success("उपयोगकर्ता ब्लॉक हो गया।"); qc.invalidateQueries({ queryKey: ["adminPhotos"] }); },
    onError: (e) => toast.error(errText(e)),
  });
  return (
    <div className="space-y-4">
      <p className="rounded-md bg-parchment-deep/50 p-3 text-sm text-[#5A3D26]">
        यहाँ सिर्फ़ वे फ़ोटो दिखती हैं जिन्हें उपयोगकर्ता ने <b>यूनिवर्सल (सबके लिए)</b> चुना है। मंज़ूरी के बाद ही वे होम पेज पर दिखती हैं। परिवार या चुने हुए सदस्यों वाली निजी फ़ोटो एडमिन को भी नहीं दिखतीं।
      </p>
      <div className="flex gap-2">
        {([["pending", "समीक्षा बाकी"], ["approved", "मंज़ूर (लाइव)"], ["removed", "हटाई गई"]] as const).map(([id, l]) => (
          <button key={id} onClick={() => setStatus(id)} className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${status === id ? "border-maroon bg-maroon text-gold-light" : "border-gold-dark/50 text-maroon"}`}>{l}</button>
        ))}
      </div>
      {isLoading ? <Spinner /> : !data?.length ? (
        <p className="py-10 text-center text-[#6B4A2E]">इस सूची में कुछ नहीं है।</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((p) => (
            <div key={p.id} className="vs-card overflow-hidden rounded-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.photo} alt={p.title} className="h-52 w-full object-cover" />
              <div className="space-y-2 p-3">
                <p className="font-bold text-ink">{p.title}</p>
                {p.description && <p className="text-sm text-[#6B4A2E]">{p.description}</p>}
                <p className="text-xs text-[#8A6E4A]">{p.uploader_name} · {p.mobile_number}{p.blocked ? " · ब्लॉक" : ""} · {date(p.created_at)}</p>
                {p.moderation_note && <p className="text-xs text-red-700">कारण: {p.moderation_note}</p>}
                <div className="flex flex-wrap gap-2">
                  {status !== "approved" && (
                    <button onClick={() => review.mutate({ id: p.id, decision: "approve" })} className="inline-flex items-center gap-1 rounded bg-green-700 px-3 py-1.5 text-sm font-bold text-white">
                      <CheckCircle2 className="size-4" /> मंज़ूर
                    </button>
                  )}
                  {status !== "removed" && (
                    <button
                      onClick={() => {
                        const note = window.prompt("हटाने का कारण (उपयोगकर्ता को दिखेगा)");
                        if (note !== null) review.mutate({ id: p.id, decision: "remove", note });
                      }}
                      className="inline-flex items-center gap-1 rounded border-2 border-red-600 px-3 py-1.5 text-sm font-bold text-red-700"
                    >
                      <Trash2 className="size-4" /> हटाइए
                    </button>
                  )}
                  {!p.blocked && (
                    <button
                      onClick={() => {
                        const reason = window.prompt("उपयोगकर्ता को ब्लॉक करने का कारण");
                        if (reason !== null) block.mutate({ user_id: p.user_id, reason });
                      }}
                      className="inline-flex items-center gap-1 rounded border-2 border-gold-dark px-3 py-1.5 text-sm font-bold text-maroon"
                    >
                      <Ban className="size-4" /> अपलोडर ब्लॉक
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
