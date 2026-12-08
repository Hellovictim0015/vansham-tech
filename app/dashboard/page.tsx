"use client";

import React from "react";
import Link from "next/link";
import { Plus, Maximize2, Copy, CheckCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import AddMemberForm from "./components/AddMemberForm";
import InviteModal from "./components/InviteModal";
import AddMemoryModal from "./components/AddMemoryModal";
import { useMe } from "@/hooks/api/useAuth";
import { useT } from "@/providers/I18nProvider";
import { DemoTour } from "@/components/vansham/DemoTour";
import { TreeArt } from "@/components/vansham/TreeArt";

const MemoryCard = ({
  tag,
  title,
  description,
  featured = false,
  delay = 0,
}: {
  tag: string;
  title: string;
  description: string;
  featured?: boolean;
  delay?: number;
}) => (
  <article
    className={`vs-card vs-rise overflow-hidden rounded-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_26px_rgba(60,30,10,.2)] ${
      featured ? "" : "flex gap-3"
    }`}
    style={{ animationDelay: `${delay}s` }}
  >
    <div
      className={`relative flex items-center justify-center bg-gradient-to-br from-parchment-deep to-[#D9B96A] ${
        featured ? "h-48" : "w-24 shrink-0"
      }`}
    >
      <span className="text-4xl opacity-60">👨‍👩‍👧‍👦</span>
    </div>
    <div className={featured ? "p-5" : "flex flex-col justify-center p-3"}>
      <span className="mb-1.5 inline-block w-fit rounded-sm border border-gold bg-maroon px-2 py-0.5 text-[10px] font-bold tracking-widest text-parchment-light">
        {tag}
      </span>
      <h4 className={`font-bold text-ink ${featured ? "mb-2 text-lg" : "mb-1 line-clamp-2 text-sm"}`}>
        {title}
      </h4>
      <p className="line-clamp-2 text-sm text-[#6B4A2E]">{description}</p>
      {featured && (
        <button className="mt-3 text-sm font-bold text-maroon hover:underline">आगे पढ़िए →</button>
      )}
    </div>
  </article>
);

export default function DashboardHome() {
  const t = useT();
  const [showAddMember, setShowAddMember] = React.useState(false);
  const [showInvite, setShowInvite] = React.useState(false);
  const [showAddMemory, setShowAddMemory] = React.useState(false);
  const { data: user } = useMe();
  const [copied, setCopied] = React.useState(false);

  const copyReferralCode = () => {
    if (user?.my_referral_code) {
      navigator.clipboard.writeText(user.my_referral_code);
      setCopied(true);
      toast.success("रेफ़रल कोड कॉपी हो गया!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 md:p-8">
      <DemoTour userId={user?.id} />
      {/* Welcome decree */}
      <section
        data-tour="hero"
        className="vs-rise relative overflow-hidden rounded-md border-2 border-gold p-6 text-parchment-light shadow-[0_14px_30px_rgba(60,10,16,.35)] sm:p-8"
        style={{ background: "linear-gradient(135deg,#5E0E18,#7A1220 55%,#8E1626)" }}
      >
        <Sparkles className="absolute -right-4 -top-4 size-32 rotate-12 text-gold opacity-15" />
        <div className="absolute inset-2 border border-gold/40" style={{ borderStyle: "double", borderWidth: 3 }} />
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h1 className="font-display text-3xl text-gold-light sm:text-4xl">
              {t("dash.hello")} {user?.name || "—"}!
            </h1>
            <p className="mt-2 max-w-md text-[#F3E3BE]">
              {t("dash.welcome")}
            </p>
          </div>
          {user?.my_referral_code && (
            <div className="min-w-[210px] rounded-md border border-gold/60 bg-black/20 p-4">
              <span className="text-[11px] font-bold tracking-[0.2em] text-gold-light">{t("dash.refcode")}</span>
              <div className="mt-2 flex items-center justify-between gap-3 rounded border border-gold/30 bg-black/20 px-3 py-2">
                <code className="font-display text-lg tracking-wider">{user.my_referral_code}</code>
                <button
                  onClick={copyReferralCode}
                  aria-label="कोड कॉपी करें"
                  className="transition active:scale-95 hover:scale-110"
                >
                  {copied ? <CheckCircle className="size-4 text-green-300" /> : <Copy className="size-4" />}
                </button>
              </div>
              <p className="mt-2 text-[11px] text-[#E9D3A0]">परिवार को भेजिए ताकि वे आपके वृक्ष से जुड़ें।</p>
            </div>
          )}
        </div>
      </section>

      {/* Tree */}
      <section
        data-tour="tree"
        className="vs-panel vs-rise grid items-center gap-6 p-5 md:p-8 lg:grid-cols-2"
        style={{ animationDelay: ".1s" }}
      >
        <div className="pointer-events-none absolute inset-2.5 border-2 border-double border-gold-dark" />
        <div className="relative">
          <TreeArt maxWidth={460} />
          <p className="mt-1 text-center text-sm text-[#6B4A2E]">वृक्ष पर माउस ले जाइए — पत्तियाँ हवा में झूमेंगी।</p>
        </div>
        <div className="relative text-center lg:text-left">
          <h2 className="font-display text-3xl leading-tight text-maroon sm:text-4xl md:text-[42px]">
            {t("dash.legacy1")}
            <br />
            <span className="text-ink">{t("dash.legacy2")}</span>
          </h2>
          <p className="mx-auto mt-4 mb-7 max-w-md text-[#3A2214] lg:mx-0">
            हमारे संवादात्मक वृक्ष में परिवार का इतिहास खोजिए। खींचिए, ज़ूम कीजिए और पीढ़ियों के रिश्तों को देखिए।
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
            <Link href="/dashboard/family-tree" className="vs-btn group">
              <Maximize2 className="size-5 transition-transform group-hover:rotate-12" />
              {t("dash.explore")}
            </Link>
            <button onClick={() => setShowAddMember(true)} className="vs-btn vs-btn-ghost">
              <Plus className="size-5" />
              {t("dash.addanc")}
            </button>
          </div>
        </div>
      </section>

      {/* Memories */}
      <section data-tour="memories" className="vs-rise" style={{ animationDelay: ".2s" }}>
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <h2 className="font-display text-2xl text-maroon">{t("dash.memories")}</h2>
          <button onClick={() => setShowAddMemory(true)} className="vs-btn vs-btn-ghost !min-h-[44px]">
            <Plus className="size-4" />
            {t("dash.newmemory")}
          </button>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <MemoryCard
            tag="ब्लॉग"
            title="हमारे परिवार के अनमोल पलों का उत्सव"
            description="पीढ़ियों की यात्रा को परिभाषित करने वाली यादों, पड़ावों और क्षणों का संग्रह।"
            featured
            delay={0.25}
          />
          <div className="space-y-4">
            <MemoryCard
              tag="समाचार"
              title="दादा-दादी की स्वर्ण वर्षगाँठ का उत्सव"
              description="उस सुंदर दिन की याद जब हमारे दादा-दादी ने साथ के 50 वर्ष पूरे किए।"
              delay={0.3}
            />
            <MemoryCard
              tag="ब्लॉग"
              title="पारिवारिक मिलन — एक यादगार दिन"
              description="हँसी, कहानियों और अविस्मरणीय पलों से भरा एक आनंदमय मिलन।"
              delay={0.35}
            />
            <MemoryCard
              tag="ब्लॉग"
              title="हमारा पैतृक घर और परंपराएँ"
              description="पीढ़ी दर पीढ़ी चली आ रही कहानियाँ, परंपराएँ और यादें।"
              delay={0.4}
            />
          </div>
        </div>
      </section>

      {showAddMember && <AddMemberForm onClose={() => setShowAddMember(false)} />}
      {showInvite && <InviteModal onClose={() => setShowInvite(false)} />}
      {showAddMemory && <AddMemoryModal onClose={() => setShowAddMemory(false)} />}
    </div>
  );
}
