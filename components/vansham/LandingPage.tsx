"use client";

import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  Users,
  Image as ImageIcon,
  ShieldCheck,
  Dna,
  FileText,
  Gem,
  TreePine,
  Camera,
  Share2,
  UserPlus,
  Shuffle,
  Heart,
  Globe2,
  Lock,
} from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { TreeArt } from "@/components/vansham/TreeArt";
import { LanguageSelect } from "@/components/vansham/LanguagePicker";
import { useT } from "@/providers/I18nProvider";

interface UniversalPhoto {
  id: number;
  title: string;
  description: string;
  photo: string;
  purpose: string;
  uploader_name: string;
}
interface UniversalFeed {
  data: UniversalPhoto[];
  total: number;
  creators: number;
}

const PURPOSE_HI: Record<string, string> = {
  Weddings: "विवाह",
  Elders: "बुज़ुर्ग",
  "Ancestral Home": "पैतृक घर",
  Travels: "यात्राएँ",
};

const GOLD = "#E9C46A";

function Seal({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 46 46" aria-hidden="true">
      <circle cx="23" cy="23" r="21" fill="#7A1220" stroke={GOLD} strokeWidth="2" />
      <path d="M23 33V21M23 25c-4-1-7-4-7-8M23 22c4-1 7-4 7-8M23 29c-3 0-5-2-6-4M23 28c3 0 5-2 6-4" stroke={GOLD} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2" fill={GOLD} />
      <circle cx="30" cy="13" r="2" fill={GOLD} />
      <circle cx="23" cy="12" r="2.2" fill={GOLD} />
    </svg>
  );
}

function SectionTitle({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto mb-9 max-w-2xl text-center">
      <div className="font-accent text-sm italic tracking-[0.3em] text-[#D8BE8A]">{kicker}</div>
      <h2 className="mt-2 font-display text-3xl leading-tight text-[#F6E3B0] sm:text-4xl">{title}</h2>
      <svg width="200" height="14" viewBox="0 0 260 18" aria-hidden="true" className="mx-auto mt-3 block">
        <path d="M0 9h112M148 9h112" stroke="#A67420" strokeWidth="1.5" />
        <path d="M130 2l7 7-7 7-7-7z" fill="#E9C46A" stroke="#A67420" />
      </svg>
      {sub && <p className="mt-3 text-[16px] leading-relaxed text-[#E9D7B0]/85">{sub}</p>}
    </div>
  );
}

const reveal = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5 },
};

export function LandingPage({ onStart, onLogin }: { onStart: () => void; onLogin: () => void }) {
  const t = useT();
  const feed = useQuery({
    queryKey: ["universalGallery"],
    queryFn: async () => (await apiClient.get<UniversalFeed>("/gallery/universal?limit=18")).data,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
  const photos = useMemo(() => feed.data?.data ?? [], [feed.data]);

  const steps = [
    { icon: UserPlus, title: "खाता बनाइए", text: "मोबाइल नंबर और OTP से मिनटों में पंजीकरण कीजिए।" },
    { icon: TreePine, title: "वंश-वृक्ष बनाइए", text: "मूल पुरुष से शुरू कर पत्नी, संतान और अगली पीढ़ियाँ जोड़ते जाइए।" },
    { icon: Users, title: "परिवार को जोड़िए", text: "अपना रेफ़रल कोड भेजिए — रिश्तेदार जुड़कर यादें, दस्तावेज़ और कुल रत्न जोड़ सकते हैं।" },
    { icon: Share2, title: "तय कीजिए कौन देखे", text: "हर फ़ोटो और दस्तावेज़ के लिए परिवार, चुने हुए सदस्य, यूनिवर्सल या पासवर्ड-निजी चुनिए।" },
  ];

  const features = [
    { icon: TreePine, title: "जीवंत वंश-वृक्ष", text: "कई विवाह, सौतेले रिश्ते और पीढ़ियाँ — सब साफ़ दिखते हैं।" },
    { icon: ImageIcon, title: "चित्र दीर्घा", text: "पुरानी तस्वीरों को कहानी के साथ सहेजिए।" },
    { icon: FileText, title: "सुरक्षित दस्तावेज़", text: "पासवर्ड और चुने हुए सदस्यों तक सीमित साझेदारी।" },
    { icon: Gem, title: "कुल रत्न", text: "परिवार के सम्मानित सदस्यों को मंज़ूरी-आधारित सम्मान।" },
    { icon: Dna, title: "डीएनए खोज", text: "बिछड़े रिश्तों तक पहुँचने की कोशिश।" },
    { icon: ShieldCheck, title: "आपका डेटा, आपकी मर्ज़ी", text: "निजी चीज़ें एडमिन तक को नहीं दिखतीं।" },
  ];

  return (
    <div className="w-full text-[#F3E3BE]">
      {/* top bar */}
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <div className="flex items-center gap-3">
          <Seal />
          <div>
            <div className="font-display text-[26px] leading-none text-[#E9C46A]">वंशम</div>
            <div className="font-accent text-xs italic tracking-[0.16em] text-[#D8BE8A]">REGISTRY</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSelect className="hidden w-44 sm:block" />
          <button onClick={onLogin} className="rounded-md border border-[#E9C46A]/60 px-4 py-2 text-sm font-bold text-[#F6E3B0] transition hover:bg-white/10">
            {t("auth.login")}
          </button>
          <button onClick={onStart} className="vs-btn !px-5 !py-2 text-sm">
            {t("auth.start")}
          </button>
        </div>
      </header>

      {/* hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-14 pt-8 md:grid-cols-[1.1fr_1fr] md:pt-14">
        <motion.div {...reveal} className="text-center md:text-left">
          <div className="font-accent text-sm italic tracking-[0.3em] text-[#D8BE8A]">॥ शुभ वंशावली ॥</div>
          <h1 className="mt-3 font-display text-4xl leading-[1.15] text-[#F6E3B0] sm:text-5xl lg:text-6xl">{t("auth.headline")}</h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[#E9D7B0]/90 md:mx-0">
            वंशम में परिवार की हर पीढ़ी, हर रिश्ता, हर याद एक वृक्ष की तरह संजोई जाती है — ताकि आने वाली संतानें अपने पूर्वजों को जान सकें।
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4 md:justify-start">
            <button className="vs-btn" onClick={onStart}>{t("auth.start")}</button>
            <a href="#universal" className="inline-flex items-center gap-2 rounded-md border-2 border-[#E9C46A]/70 px-5 py-3 font-bold text-[#F6E3B0] transition hover:bg-white/10">
              <ImageIcon className="size-4" /> यादों की झलक देखिए
            </a>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm md:justify-start">
            <span className="flex items-center gap-2"><Lock className="size-4 text-[#E9C46A]" /> निजी चीज़ें सिर्फ़ आपकी मर्ज़ी से दिखें</span>
            <span className="flex items-center gap-2"><Heart className="size-4 text-[#E9C46A]" /> हर पीढ़ी के लिए</span>
          </div>
        </motion.div>
        <motion.div {...reveal} className="rounded-2xl border border-[#E9C46A]/30 bg-[#F4E7C8] p-4 shadow-2xl">
          <TreeArt maxWidth={480} />
        </motion.div>
      </section>

      {/* how it works */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionTitle kicker="॥ मार्गदर्शिका ॥" title="वंशम कैसे काम करता है" sub="चार आसान कदमों में अपनी वंशावली शुरू कीजिए।" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div key={s.title} {...reveal} transition={{ duration: 0.5, delay: i * 0.08 }} className="relative rounded-xl border border-[#E9C46A]/30 bg-white/5 p-6 backdrop-blur-sm">
              <span className="absolute -top-3 left-5 rounded-full bg-[#E9C46A] px-3 py-0.5 text-sm font-black text-[#4A1520]">{i + 1}</span>
              <s.icon className="mb-3 size-8 text-[#E9C46A]" />
              <h3 className="font-display text-xl text-[#F6E3B0]">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#E9D7B0]/85">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* universal gallery */}
      <section id="universal" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-14">
        <SectionTitle
          kicker="॥ यूनिवर्सल दीर्घा ॥"
          title="वंशम परिवारों की यादें"
          sub="वंशम के सदस्यों ने ये तस्वीरें सबके साथ साझा की हैं। हर बार नई झलक।"
        />
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[#D8BE8A]">
          <span className="flex items-center gap-2">
            <Globe2 className="size-4" />
            {feed.data ? `${feed.data.total} तस्वीरें · ${feed.data.creators} क्रिएटर` : "लोड हो रहा है…"}
          </span>
          <button
            onClick={() => feed.refetch()}
            disabled={feed.isFetching}
            className="inline-flex items-center gap-2 rounded-full border border-[#E9C46A]/60 px-4 py-1.5 font-bold text-[#F6E3B0] transition hover:bg-white/10 disabled:opacity-50"
          >
            <Shuffle className={`size-4 ${feed.isFetching ? "animate-spin" : ""}`} /> नई तस्वीरें
          </button>
        </div>

        {feed.isLoading ? (
          <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
            {[180, 240, 200, 260, 220, 190, 250, 210].map((h, i) => (
              <div key={i} style={{ height: h }} className="mb-4 animate-pulse rounded-xl bg-white/10" />
            ))}
          </div>
        ) : photos.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-[#E9C46A]/40 px-6 py-14 text-center">
            <Camera className="mx-auto mb-3 size-10 text-[#E9C46A]" />
            <p className="font-display text-2xl text-[#F6E3B0]">यहाँ पहली तस्वीर आपकी हो सकती है</p>
            <p className="mx-auto mt-2 max-w-lg text-[#E9D7B0]/85">
              खाता बनाइए, चित्र दीर्घा में फ़ोटो जोड़ते समय “यूनिवर्सल” चुनिए — वह सीधे यहाँ सबको दिखेगी।
            </p>
          </div>
        ) : (
          <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
            {photos.map((p, i) => (
              <motion.figure
                key={p.id}
                {...reveal}
                transition={{ duration: 0.45, delay: (i % 6) * 0.05 }}
                className="group relative mb-4 break-inside-avoid overflow-hidden rounded-xl border border-[#E9C46A]/30 bg-black/20 shadow-lg"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.photo} alt={p.title} loading="lazy" className="w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pt-10 opacity-100 md:opacity-0 md:transition-opacity md:group-hover:opacity-100">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#E9C46A]">{PURPOSE_HI[p.purpose] ?? p.purpose}</p>
                  <p className="line-clamp-1 font-display text-[15px] text-white">{p.title}</p>
                  <p className="text-[11px] text-white/60">{p.uploader_name}</p>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        )}
      </section>

      {/* creators */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <motion.div {...reveal} className="overflow-hidden rounded-2xl border-2 border-[#E9C46A]/50 bg-gradient-to-br from-[#7A1220] to-[#4A1520] p-8 text-center shadow-2xl sm:p-12">
          <Camera className="mx-auto mb-3 size-10 text-[#E9C46A]" />
          <h2 className="font-display text-3xl text-[#F6E3B0] sm:text-4xl">क्रिएटर बनिए, अपनी विरासत दुनिया को दिखाइए</h2>
          <p className="mx-auto mt-3 max-w-2xl text-[17px] leading-relaxed text-[#F0DFC0]/90">
            आपके पास पुरानी तस्वीरें, पारिवारिक परंपराएँ या वंश की कहानियाँ हैं? वंशम पर साझा कीजिए। यूनिवर्सल चुनी हुई तस्वीरें इसी पेज पर सबको दिखती हैं, और आपके निजी परिवार-अभिलेख सुरक्षित रहते हैं।
          </p>
          <div className="mx-auto mt-7 grid max-w-3xl gap-4 text-left sm:grid-cols-3">
            {[
              ["1. जुड़िए", "मुफ़्त पंजीकरण करके अपना वृक्ष शुरू कीजिए।"],
              ["2. फ़ोटो जोड़िए", "चित्र दीर्घा में “यूनिवर्सल” चुनकर तस्वीर साझा कीजिए।"],
              ["3. जुड़ाव बढ़ाइए", "रेफ़रल कोड से रिश्तेदारों और अन्य क्रिएटर्स को साथ लाइए।"],
            ].map(([h, tx]) => (
              <div key={h} className="rounded-lg bg-black/20 p-4">
                <div className="font-bold text-[#E9C46A]">{h}</div>
                <div className="mt-1 text-sm text-[#F0DFC0]/85">{tx}</div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button className="vs-btn" onClick={onStart}>{t("auth.start")}</button>
            <button onClick={onLogin} className="rounded-md border-2 border-[#E9C46A]/70 px-6 py-3 font-bold text-[#F6E3B0] transition hover:bg-white/10">
              {t("auth.login")}
            </button>
          </div>
        </motion.div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionTitle kicker="॥ विशेषताएँ ॥" title="एक जगह, पूरा परिवार" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div key={f.title} {...reveal} transition={{ duration: 0.45, delay: (i % 3) * 0.07 }} className="flex gap-4 rounded-xl border border-[#E9C46A]/25 bg-white/5 p-5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-[#E9C46A]/70 bg-[#7A1220] text-[#E9C46A]">
                <f.icon className="size-6" />
              </span>
              <div>
                <h3 className="font-display text-xl text-[#F6E3B0]">{f.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[#E9D7B0]/85">{f.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="px-4 pb-10 pt-6 text-center text-sm text-[#D8BE8A]/80">
        <div className="mx-auto mb-4 h-px w-24 bg-[#E9C46A]/40" />
        वंशम · पीढ़ियों की विरासत, एक जगह
      </footer>
    </div>
  );
}
