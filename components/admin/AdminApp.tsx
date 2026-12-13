"use client";

import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Shield, LogOut, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { adminApi, errText } from "@/lib/api/adminClient";
import { StatsTab, UsersTab, PhotosTab } from "./AdminTabs1";
import { PlansTab, DnaOrdersTab, KulDocsTab } from "./AdminTabs2";

type Tab = "stats" | "users" | "photos" | "plans" | "dna" | "kul";
const TABS: { id: Tab; label: string }[] = [
  { id: "stats", label: "आँकड़े" },
  { id: "users", label: "उपयोगकर्ता व ब्लॉक" },
  { id: "photos", label: "फ़ोटो समीक्षा" },
  { id: "plans", label: "प्लान व कीमतें" },
  { id: "dna", label: "डीएनए ऑर्डर" },
  { id: "kul", label: "कुल रत्न अनुरोध" },
];

export default function AdminApp() {
  const qc = useQueryClient();
  const [mounted, setMounted] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [tab, setTab] = useState<Tab>("stats");

  useEffect(() => {
    setMounted(true);
    setHasToken(!!Cookies.get("admin_token"));
  }, []);

  const me = useQuery({
    queryKey: ["adminMe", hasToken],
    enabled: mounted && hasToken,
    retry: false,
    queryFn: async () => (await adminApi.get("/admin/me")).data.admin as { id: number; name: string },
  });

  // a stale / non-admin token → back to the login form
  useEffect(() => {
    if (me.isError) {
      Cookies.remove("admin_token", { path: "/" });
      setHasToken(false);
    }
  }, [me.isError]);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#F4E7C8] text-ink">
      {!hasToken || !me.data ? (
        me.isLoading && hasToken ? (
          <div className="flex min-h-screen items-center justify-center">
            <Loader2 className="size-8 animate-spin text-maroon" />
          </div>
        ) : (
          <AdminLogin onDone={() => { setHasToken(true); qc.invalidateQueries({ queryKey: ["adminMe"] }); }} />
        )
      ) : (
        <div className="mx-auto max-w-6xl p-4 md:p-8">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-gold-dark/60 bg-maroon px-5 py-4 text-gold-light">
            <div className="flex items-center gap-3">
              <Shield className="size-7" />
              <div>
                <h1 className="font-display text-2xl leading-none">वंशम — मुख्य एडमिन</h1>
                <p className="text-sm opacity-80">नमस्ते, {me.data.name}</p>
              </div>
            </div>
            <button
              onClick={() => { Cookies.remove("admin_token", { path: "/" }); setHasToken(false); qc.clear(); }}
              className="inline-flex items-center gap-2 rounded-md border border-gold/60 px-3 py-1.5 text-sm font-bold hover:bg-white/10"
            >
              <LogOut className="size-4" /> बाहर निकलें
            </button>
          </header>

          <nav className="mb-5 flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition ${
                  tab === t.id ? "border-maroon bg-maroon text-gold-light" : "border-gold-dark/50 bg-parchment text-maroon hover:bg-parchment-deep/60"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <main className="rounded-xl border-2 border-gold-dark/40 bg-parchment-light p-4 md:p-6">
            {tab === "stats" && <StatsTab goto={(t) => setTab(t as Tab)} />}
            {tab === "users" && <UsersTab />}
            {tab === "photos" && <PhotosTab />}
            {tab === "plans" && <PlansTab />}
            {tab === "dna" && <DnaOrdersTab />}
            {tab === "kul" && <KulDocsTab />}
          </main>
        </div>
      )}
    </div>
  );
}

function AdminLogin({ onDone }: { onDone: () => void }) {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            const r = await adminApi.post("/admin/login/admin", { mobile_number: mobile.trim(), password });
            Cookies.set("admin_token", r.data.token, { expires: 1, path: "/", sameSite: "strict" });
            onDone();
          } catch (err) {
            toast.error(errText(err, "लॉगिन नहीं हो सका।"));
          } finally {
            setBusy(false);
          }
        }}
        className="w-full max-w-sm space-y-4 rounded-xl border-2 border-gold-dark bg-parchment-light p-7 shadow-xl"
      >
        <div className="text-center">
          <Shield className="mx-auto mb-2 size-9 text-maroon" />
          <h1 className="font-display text-2xl text-maroon">मुख्य एडमिन लॉगिन</h1>
          <p className="text-sm text-[#6B4A2E]">सिर्फ़ वंशम के मालिक के लिए</p>
        </div>
        <input className="vs-input" placeholder="एडमिन आईडी" autoComplete="username" value={mobile} onChange={(e) => setMobile(e.target.value)} />
        <input className="vs-input" type="password" placeholder="पासवर्ड" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button disabled={!mobile || !password || busy} className="vs-btn w-full">
          {busy && <Loader2 className="size-4 animate-spin" />} लॉगिन
        </button>
      </form>
    </div>
  );
}
