"use client";

import { Settings, User, Bell, Lock, Palette, Globe, ChevronRight } from "lucide-react";
import Link from "next/link";
import { PageHeader, Panel } from "@/components/vansham/PageHeader";
import { LanguageGrid } from "@/components/vansham/LanguagePicker";
import { TOUR_REPLAY_EVENT } from "@/components/vansham/DemoTour";
import { useT } from "@/providers/I18nProvider";
import { useRouter } from "next/navigation";
import { PlayCircle } from "lucide-react";

const ITEMS = [
  { icon: User, label: "प्रोफ़ाइल सेटिंग्स", description: "अपनी व्यक्तिगत जानकारी बदलिए", href: "/dashboard/profile" },
  { icon: Bell, label: "सूचनाएँ", description: "सूचनाओं की पसंद तय कीजिए" },
  { icon: Lock, label: "गोपनीयता व सुरक्षा", description: "तय कीजिए कि आपका डेटा कौन देख सकता है" },
  { icon: Palette, label: "रूप-रंग", description: "वेबसाइट का रूप अपनी पसंद से बदलिए" },
];

export default function SettingsPage() {
  const t = useT();
  const router = useRouter();
  return (
    <div className="mx-auto max-w-4xl p-4 md:p-8">
      <PageHeader icon={<Settings className="size-7" />} title={t("nav.settings")} sub={t("set.sub")} />
      <Panel delay={0.08}>
        <div className="mb-5">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-maroon text-gold-light"><Globe className="size-5" /></div>
            <div>
              <p className="font-bold text-ink">{t("set.language")}</p>
              <p className="text-sm text-[#6B4A2E]">{t("set.languagedesc")}</p>
            </div>
          </div>
          <LanguageGrid />
        </div>
        <button
          type="button"
          onClick={() => { router.push("/dashboard"); setTimeout(() => window.dispatchEvent(new Event(TOUR_REPLAY_EVENT)), 700); }}
          className="vs-card group mb-3 flex w-full items-center gap-4 rounded-md p-4 text-left transition-all hover:-translate-y-0.5"
        >
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-maroon text-gold-light"><PlayCircle className="size-5" /></div>
          <div className="min-w-0 flex-1"><p className="font-bold text-ink">{t("set.tour")}</p><p className="text-sm text-[#6B4A2E]">{t("set.tourdesc")}</p></div>
          <ChevronRight className="size-5 text-maroon transition-transform group-hover:translate-x-1" />
        </button>
        <div className="space-y-3">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const inner = (
              <>
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-maroon text-gold-light">
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink">{item.label}</p>
                  <p className="text-sm text-[#6B4A2E]">{item.description}</p>
                </div>
                <ChevronRight className="size-5 text-maroon transition-transform group-hover:translate-x-1" />
              </>
            );
            const cls =
              "vs-card group flex items-center gap-4 rounded-md p-4 transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_20px_rgba(60,30,10,.18)]";
            return item.href ? (
              <Link key={item.label} href={item.href} className={cls}>
                {inner}
              </Link>
            ) : (
              <div key={item.label} className={`${cls} cursor-pointer`}>
                {inner}
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
