"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, FileText, CheckCircle2, Circle } from "lucide-react";
import { toast } from "sonner";
import { FarmaanModal } from "@/components/vansham/FarmaanModal";
import { apiClient } from "@/lib/api/client";
import { usePlans, formatDuration } from "@/lib/plans";
import { payWithRazorpay } from "@/lib/razorpay-client";
import { useMe } from "@/hooks/api/useAuth";
import { PlanPoints } from "@/components/vansham/PlanPoints";

const errText = (e: any, fb: string) => e?.response?.data?.message || e?.message || fb;

/** "जनरेट डॉक्यूमेंट": choose a plan → name + about/story → pay. The price comes from the admin-set plan. */
export default function GenerateDocModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const { data: user } = useMe();
  const { data: plans, isLoading } = usePlans("kul_doc");
  const [step, setStep] = useState<1 | 2>(1);
  const [planId, setPlanId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const plan = plans?.find((p) => p.id === planId);

  const pay = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post("/kul-ratna/documents", { plan_id: planId, name: name.trim(), about: about.trim() });
      const result = await payWithRazorpay({
        order: data.order,
        description: `कुल रत्न दस्तावेज़ — ${data.plan_title}`,
        name: user?.name,
        contact: user?.mobile_number,
      });
      if (!result) return "cancelled" as const;
      await apiClient.post("/payment/confirm", result);
      return "paid" as const;
    },
    onSuccess: (r) => {
      if (r === "paid") {
        toast.success("भुगतान हो गया — आपका अनुरोध एडमिन को मिल गया है।");
        qc.invalidateQueries({ queryKey: ["kulDocRequests"] });
        onClose();
      } else toast.info("भुगतान पूरा नहीं हुआ। अनुरोध सहेजा नहीं गया।");
    },
    onError: (e) => toast.error(errText(e, "भुगतान शुरू नहीं हो सका।")),
  });

  return (
    <FarmaanModal onClose={onClose} maxWidth={520} label="जनरेट डॉक्यूमेंट">
      <h2 className="flex items-center gap-2 font-display text-2xl text-maroon"><FileText className="size-6" /> जनरेट डॉक्यूमेंट</h2>
      <p className="mb-4 text-sm text-[#5A3D26]">{step === 1 ? "पहले अपना प्लान चुनिए।" : "नाम और कहानी लिखिए, फिर भुगतान कीजिए।"}</p>

      {step === 1 ? (
        <div className="space-y-3">
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="size-6 animate-spin text-maroon" /></div>
          ) : !plans?.length ? (
            <p className="rounded-md border-2 border-dashed border-gold-dark/50 p-5 text-center text-[#6B4A2E]">अभी कोई प्लान उपलब्ध नहीं है। कृपया बाद में कोशिश कीजिए।</p>
          ) : (
            plans.map((p) => {
              const on = p.id === planId;
              return (
                <button key={p.id} type="button" onClick={() => setPlanId(p.id)} className={`flex w-full items-center gap-3 rounded-md border-2 p-4 text-left transition ${on ? "border-maroon bg-parchment-light shadow-md" : "border-gold-dark/50 bg-parchment-light/50 hover:bg-parchment-light"}`}>
                  {on ? <CheckCircle2 className="size-5 shrink-0 text-maroon" /> : <Circle className="size-5 shrink-0 text-gold-dark" />}
                  <div className="flex-1">
                    <p className="font-bold text-maroon">{p.title}</p>
                    <p className="text-sm text-[#5A3D26]">{formatDuration(p.duration_minutes)}{p.description ? ` · ${p.description}` : ""}</p>
                    <PlanPoints points={p.features} className="mt-1.5" />
                  </div>
                  <p className="font-display text-2xl text-maroon">₹{p.amount.toLocaleString("en-IN")}</p>
                </button>
              );
            })
          )}
          <button disabled={!planId} onClick={() => setStep(2)} className="vs-btn w-full">आगे बढ़िए</button>
        </div>
      ) : (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); pay.mutate(); }}>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-maroon">नाम</label>
            <input className="vs-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="जिनके बारे में दस्तावेज़ बनवाना है" maxLength={150} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-maroon">उनके बारे में / कहानी</label>
            <textarea className="vs-input min-h-[140px] resize-y py-3" value={about} onChange={(e) => setAbout(e.target.value)} placeholder="उपलब्धियाँ, योगदान, जीवन की ख़ास बातें…" maxLength={5000} />
          </div>
          <div className="flex items-center justify-between rounded-md bg-parchment-deep/50 p-3 text-sm">
            <span className="text-[#5A3D26]">{plan?.title} · {formatDuration(plan?.duration_minutes)}</span>
            <span className="font-display text-xl text-maroon">₹{plan?.amount.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(1)} className="rounded-md border-2 border-gold-dark/60 px-5 py-2 font-bold text-maroon">पीछे</button>
            <button disabled={!name.trim() || !about.trim() || pay.isPending} className="vs-btn flex-1">
              {pay.isPending && <Loader2 className="size-4 animate-spin" />} भुगतान कीजिए
            </button>
          </div>
        </form>
      )}
    </FarmaanModal>
  );
}

export function useKulDocRequests() {
  return useQuery({
    queryKey: ["kulDocRequests"],
    queryFn: async () => (await apiClient.get("/kul-ratna/documents")).data.data as any[],
  });
}
