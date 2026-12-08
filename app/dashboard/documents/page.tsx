"use client";

import { FileText, FolderOpen } from "lucide-react";
import { useT } from "@/providers/I18nProvider";
import { PageHeader, Panel } from "@/components/vansham/PageHeader";

const DOCS = [
  { t: "जन्म प्रमाण-पत्र", n: "संग्रहित अभिलेख" },
  { t: "विवाह प्रमाण-पत्र", n: "संग्रहित अभिलेख" },
  { t: "संपत्ति के दस्तावेज़", n: "संग्रहित अभिलेख" },
  { t: "पारिवारिक अभिलेख", n: "संग्रहित अभिलेख" },
];

export default function DocumentsPage() {
  const t = useT();
  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8">
      <PageHeader
        icon={<FileText className="size-7" />}
        title={t("nav.documents")}
        sub="परिवार के ज़रूरी दस्तावेज़ सुरक्षित रखिए और कभी भी पाइए।"
      />
      <Panel delay={0.08}>
        <div className="grid gap-4 sm:grid-cols-2">
          {DOCS.map((d) => (
            <div
              key={d.t}
              className="vs-card group flex cursor-pointer items-center gap-4 rounded-md p-4 transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_20px_rgba(60,30,10,.18)]"
            >
              <div className="flex size-12 shrink-0 items-center justify-center rounded-md border-2 border-gold-dark bg-parchment text-maroon">
                <FolderOpen className="size-6" />
              </div>
              <div>
                <p className="font-bold text-ink">{d.t}</p>
                <p className="text-sm text-[#6B4A2E]">{d.n}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
