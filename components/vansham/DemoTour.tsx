"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useT } from "@/providers/I18nProvider";
import type { MsgKey } from "@/lib/i18n/keys";

export const TOUR_REPLAY_EVENT = "vansham:replay-tour";
export const tourKey = (uid: string | number) => `vansham_tour_done_${uid}`;


const STEPS: { target?: string; title: MsgKey; text: MsgKey }[] = [
  { title: "tour.welcome.t", text: "tour.welcome.x" },
  { target: "hero", title: "dash.refcode", text: "tour.hero.x" },
  { target: "tree", title: "nav.tree", text: "tour.tree.x" },
  { target: "/dashboard/family-tree", title: "nav.tree", text: "tour.tree.x" },
  { target: "/dashboard/members", title: "nav.members", text: "tour.members.x" },
  { target: "/dashboard/gallery", title: "nav.gallery", text: "tour.gallery.x" },
  { target: "/dashboard/documents", title: "nav.documents", text: "tour.documents.x" },
  { target: "/dashboard/dna-discovery", title: "nav.dna", text: "tour.dna.x" },
  { target: "/dashboard/kul-ratna", title: "nav.kul", text: "tour.kul.x" },
  { target: "/dashboard/admin", title: "nav.admin", text: "tour.admin.x" },
  { target: "memories", title: "dash.memories", text: "tour.memories.x" },
  { target: "/dashboard/profile", title: "nav.profile", text: "tour.profile.x" },
  { target: "/dashboard/settings", title: "nav.settings", text: "tour.settings.x" },
];

function findVisible(target?: string): HTMLElement | null {
  if (!target) return null;
  const list = document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`);
  for (const el of list) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

export function DemoTour({ userId }: { userId?: string | number }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });

  // auto-start the first time this user reaches the dashboard
  useEffect(() => {
    if (userId == null) return;
    if (!localStorage.getItem(tourKey(userId))) {
      const id = setTimeout(() => { setI(0); setOpen(true); }, 900);
      return () => clearTimeout(id);
    }
  }, [userId]);

  // replay from Settings
  useEffect(() => {
    const on = () => { setI(0); setOpen(true); };
    window.addEventListener(TOUR_REPLAY_EVENT, on);
    return () => window.removeEventListener(TOUR_REPLAY_EVENT, on);
  }, []);

  const finish = useCallback(() => {
    if (userId != null) localStorage.setItem(tourKey(userId), "1");
    setOpen(false);
  }, [userId]);

  const measure = useCallback(() => {
    setVp({ w: window.innerWidth, h: window.innerHeight });
    const el = findVisible(STEPS[i]?.target);
    setRect(el ? el.getBoundingClientRect() : null);
  }, [i]);

  useLayoutEffect(() => {
    if (!open) return;
    const el = findVisible(STEPS[i]?.target);
    if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
    measure();
    const id = setTimeout(measure, 450); // after smooth scroll settles
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      clearTimeout(id);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, i, measure]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      if (e.key === "ArrowRight") setI((n) => Math.min(n + 1, STEPS.length - 1));
      if (e.key === "ArrowLeft") setI((n) => Math.max(n - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, finish]);

  if (!open || typeof document === "undefined") return null;

  const step = STEPS[i];
  const last = i === STEPS.length - 1;
  const pad = 8;
  const W = Math.min(360, vp.w - 24);
  let left = (vp.w - W) / 2;
  let top = vp.h / 2 - 110;
  if (rect) {
    const below = rect.bottom + pad + 190 < vp.h;
    top = below ? rect.bottom + pad + 12 : Math.max(12, rect.top - pad - 12 - 190);
    left = rect.right + 20 + W < vp.w ? rect.right + 20 : Math.min(Math.max(12, rect.left), vp.w - W - 12);
    // sidebar items: put the card to the right of the target
    if (rect.right + 20 + W < vp.w && rect.width < 400) top = Math.min(Math.max(12, rect.top - 20), vp.h - 210);
  }

  return createPortal(
    <div className="fixed inset-0 z-[300]" role="dialog" aria-modal="true" aria-label={t(step.title)}>
      {/* spotlight: giant box-shadow around the target */}
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-lg transition-all duration-300 ease-out"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: "0 0 0 9999px rgba(30,8,10,.68), 0 0 0 3px #E9C46A, 0 0 22px 4px rgba(233,196,106,.55)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-[rgba(30,8,10,.68)]" />
      )}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />
      <div
        className="vs-paper absolute p-5 transition-all duration-300 ease-out"
        style={{ width: W, left, top, borderColor: "#B8862B" }}
      >
        <button onClick={finish} aria-label={t("tour.skip")} className="absolute right-3 top-3 text-maroon/70 hover:text-maroon">
          <X className="size-4" />
        </button>
        <div className="font-accent text-xs italic tracking-[0.2em] text-[#8A5A1A]">
          {t("tour.step")} {i + 1}/{STEPS.length}
        </div>
        <h3 className="mt-1 font-display text-xl leading-snug text-maroon">{t(step.title)}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-[#3A2214]">{t(step.text)}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button onClick={finish} className="text-sm font-semibold text-[#8A5A1A] hover:underline">
            {t("tour.skip")}
          </button>
          <div className="flex gap-2">
            {i > 0 && (
              <button onClick={() => setI(i - 1)} className="vs-btn vs-btn-ghost !min-h-[38px] !px-4 !text-sm">
                {t("tour.prev")}
              </button>
            )}
            <button
              onClick={() => (last ? finish() : setI(i + 1))}
              className="vs-btn !min-h-[38px] !px-5 !text-sm"
            >
              {last ? t("tour.done") : t("tour.next")}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
