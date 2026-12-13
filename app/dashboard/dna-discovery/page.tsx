"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, Dna } from "lucide-react";
import OrderDnaTestForm from "./components/OrderDnaTestForm";
import { useT } from "@/providers/I18nProvider";
import { PageHeader, Panel } from "@/components/vansham/PageHeader";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { usePlans } from "@/lib/plans";
import { PlanPoints } from "@/components/vansham/PlanPoints";

const ORDER_STATUS_HI: Record<string, string> = {
  created: "भुगतान बाकी",
  payment_done: "बुकिंग पक्की",
  kit_sent: "किट भेजी गई",
  sample_received: "सैंपल मिला",
  processing: "जाँच जारी",
  report_ready: "रिपोर्ट तैयार",
};

const INSIGHTS_INFO = [
  { title: "सामान्य", items: ["पैतृक मूल", "पारिवारिक संबंध", "प्रवास के पैटर्न", "जातीय संरचना"] },
  { title: "स्वास्थ्य", items: ["आनुवंशिक जोखिम", "पोषण संबंधी जानकारी", "जीवनशैली की सलाह", "वाहक स्थिति"] },
  { title: "आयु", items: ["जैविक आयु", "कोशिकीय बुढ़ापे की गति", "दीर्घायु के संकेतक", "आयु-संबंधी जानकारी"] },
];

export default function DnaDiscoveryPage() {
  const t = useT();
  const { data: plans, isLoading: plansLoading } = usePlans("dna");
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const chosen = plans?.find((p) => p.id === selectedLevel) ?? plans?.[0];
  const { data: myOrders } = useQuery({
    queryKey: ["dnaOrders"],
    queryFn: async () => (await apiClient.get("/dna/orders/my")).data.data as any[],
  });
  const latest = myOrders?.find((o) => o.payment_status === "paid");
  const [showOrderForm, setShowOrderForm] = useState(false);

  return (
    <div className="relative mx-auto max-w-5xl space-y-8 p-4 pb-12 md:p-8">
      <PageHeader
        icon={<Dna className="size-7" />}
        title={t("nav.dna")}
        sub="अपने पूर्वजों की आनुवंशिक कहानी जानिए।"
      />

      <div className="vs-rise grid gap-5 md:grid-cols-2" style={{ animationDelay: ".06s" }}>
        <div className="vs-card flex items-center justify-center rounded-md p-6">
          <h2 className="text-xl font-bold text-ink">
            स्थिति: <span className="text-[#6B4A2E]">{latest ? ORDER_STATUS_HI[latest.order_status] ?? latest.order_status : "जाँच नहीं हुई"}</span>
          </h2>
        </div>
        <button onClick={() => chosen && setShowOrderForm(true)} disabled={!chosen} className="vs-btn !min-h-[72px] text-xl">
          डीएनए जाँच मँगवाइए
        </button>
      </div>

      <Panel delay={0.1}>
        <h2 className="mb-6 font-display text-2xl text-maroon">डीएनए विश्लेषण का स्तर चुनिए</h2>
        <div className="space-y-4">
          {plansLoading && <p className="text-[#6B4A2E]">लोड हो रहा है…</p>}
          {plans && plans.length === 0 && <p className="text-[#6B4A2E]">अभी कोई जाँच उपलब्ध नहीं है।</p>}
          {plans?.map((level) => {
            const on = chosen?.id === level.id;
            return (
              <button
                key={level.id}
                onClick={() => setSelectedLevel(level.id)}
                aria-pressed={on}
                className={`flex w-full items-center gap-4 rounded-md border-2 p-5 text-left transition-all duration-300 ${
                  on
                    ? "scale-[1.01] border-maroon bg-parchment-light shadow-[0_10px_20px_rgba(60,30,10,.2)]"
                    : "border-gold-dark/50 bg-parchment-light/50 hover:bg-parchment-light"
                }`}
              >
                {on ? <CheckCircle2 className="size-6 shrink-0 text-maroon" /> : <Circle className="size-6 shrink-0 text-gold-dark" />}
                <div>
                  <h3 className="text-xl font-bold text-maroon">{level.title}</h3>
                  <p className="font-medium text-[#5A3D26]">{level.description}</p>
                  <PlanPoints points={level.features} className="mt-2" />
                </div>
                <span className="ml-auto font-display text-2xl text-maroon">₹{level.amount.toLocaleString("en-IN")}</span>
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel delay={0.15}>
        <h2 className="mb-6 font-display text-2xl text-maroon">डीएनए जानकारी</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {INSIGHTS_INFO.map((section) => (
            <div key={section.title} className="vs-card rounded-md p-5">
              <h3 className="mb-3 border-b border-gold-dark/40 pb-2 font-display text-xl text-maroon">{section.title}</h3>
              <ul className="space-y-2.5">
                {section.items.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="size-2.5 rotate-45 bg-gold-dark" />
                    <span className="font-medium text-[#3A2214]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Panel>

      {showOrderForm && chosen && <OrderDnaTestForm plan={chosen} onClose={() => setShowOrderForm(false)} />}
    </div>
  );
}
