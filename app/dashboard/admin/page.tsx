"use client";

import { Shield } from "lucide-react";
import { useT } from "@/providers/I18nProvider";
import { PageHeader, Panel } from "@/components/vansham/PageHeader";

const ITEMS = [
  { icon: "👥", label: "सदस्यों का प्रबंधन", count: 24 },
  { icon: "📧", label: "लंबित आमंत्रण", count: 3 },
  { icon: "🔒", label: "गोपनीयता सेटिंग्स", count: null },
  { icon: "📊", label: "परिवार के आँकड़े", count: null },
  { icon: "💳", label: "सदस्यता", count: null },
  { icon: "🗑️", label: "हटाई गई प्रविष्टियाँ", count: 2 },
];

export default function AdminPage() {
  const t = useT();
  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8">
      <PageHeader
        icon={<Shield className="size-7" />}
        title={t("nav.admin")}
        sub="अपने वंश-वृक्ष की सेटिंग्स और सदस्यों के अधिकार संभालिए।"
      />
      <Panel delay={0.08}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map((item) => (
            <div
              key={item.label}
              className="vs-card flex cursor-pointer items-center gap-4 rounded-md p-4 transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_20px_rgba(60,30,10,.18)]"
            >
              <span className="text-2xl">{item.icon}</span>
              <p className="flex-1 font-bold text-ink">{item.label}</p>
              {item.count !== null && (
                <span className="rounded-full border border-gold bg-maroon px-2.5 py-0.5 text-xs font-bold text-parchment-light">
                  {item.count}
                </span>
              )}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
