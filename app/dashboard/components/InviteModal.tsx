"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Copy, Check, Share2 } from "lucide-react";
import { FarmaanModal } from "@/components/vansham/FarmaanModal";

interface InviteModalProps {
  onClose: () => void;
  inviteCode?: string;
}

export default function InviteModal({
  onClose,
  inviteCode = "VAN-H-2026",
}: InviteModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <FarmaanModal onClose={onClose} maxWidth={460} bodyClassName="p-8 pt-9">
      <div className="mb-5 flex justify-center">
        <div className="flex size-14 items-center justify-center rounded-full border-2 border-gold bg-maroon">
          <Share2 className="size-6 text-gold-light" />
        </div>
      </div>
      <div className="mb-7 text-center">
        <h3 className="font-display text-2xl text-maroon mb-2">परिवारजनों को आमंत्रित कीजिए</h3>
        <p className="text-[#5A3D26]">
          यह अनूठा कोड अपने परिवारजनों को भेजिए ताकि वे आपके वृक्ष से जुड़ सकें।
        </p>
      </div>
      <div className="mb-7 rounded-md border-2 border-gold-dark bg-parchment-light p-6 text-center shadow-[inset_0_0_20px_rgba(166,116,32,.2)]">
        <span className="mb-2 block text-xs font-bold tracking-widest text-[#8A5A1A]">आमंत्रण कोड</span>
        <div className="flex items-center justify-center gap-4">
          <span className="font-display text-3xl tracking-wider text-maroon">{inviteCode}</span>
          <button
            onClick={handleCopy}
            aria-label="कोड कॉपी करें"
            className="rounded-lg border border-gold-dark bg-parchment p-2 text-maroon transition active:scale-95 hover:bg-parchment-deep"
          >
            {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
          </button>
        </div>
      </div>
      <button onClick={handleCopy} className="vs-btn w-full">
        {copied ? "कोड कॉपी हो गया!" : "आमंत्रण लिंक कॉपी कीजिए"}
      </button>
      <p className="mt-4 text-center text-xs text-[#6B4A2E]">
        इस कोड से दर्शक आपका वंश-वृक्ष देख सकेंगे।
        <br />
        एडमिन अधिकार अलग से देने होंगे।
      </p>
    </FarmaanModal>
  );
}
