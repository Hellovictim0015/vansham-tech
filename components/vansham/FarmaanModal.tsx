"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { ScrollRoller } from "./FarmaanScroll";

/** A popup shaped like a royal decree: unrolls open, rollers + kalash finials, scrollable parchment body. */
export function FarmaanModal({
  onClose,
  children,
  maxWidth = 480,
  bodyClassName = "p-7 sm:p-8",
  label,
}: {
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: number;
  bodyClassName?: string;
  label?: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  if (!mounted) return null;
  return createPortal(
    <div
      className="vs-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="vs-modal-panel" style={{ maxWidth }}>
        <div className="vs-dlg-roller" style={{ top: -16 }} aria-hidden="true">
          <ScrollRoller small />
        </div>
        <div className="vs-dlg-frame" aria-hidden="true" />
        <button
          onClick={onClose}
          aria-label="बंद करें"
          className="absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full border-2 border-gold bg-maroon text-parchment-light transition hover:scale-110"
        >
          <X className="size-4" />
        </button>
        <div className={`vs-modal-body ${bodyClassName}`}>{children}</div>
        <div className="vs-dlg-roller" style={{ bottom: -16 }} aria-hidden="true">
          <ScrollRoller small />
        </div>
      </div>
    </div>,
    document.body,
  );
}
