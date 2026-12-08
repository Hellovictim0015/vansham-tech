"use client";

import { Check, Languages } from "lucide-react";
import { LANGS } from "@/lib/i18n/languages";
import { useI18n } from "@/providers/I18nProvider";

/** Compact dropdown — used on the intro and registration screens. */
export function LanguageSelect({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{t("auth.language")}</span>
      <Languages className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-maroon" />
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        className="vs-input appearance-none pl-12"
        aria-label={t("auth.language")}
      >
        {LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.native} — {l.english}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Full grid of all languages — used in Settings. */
export function LanguageGrid() {
  const { lang, setLang } = useI18n();
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3" role="radiogroup">
      {LANGS.map((l) => {
        const on = l.code === lang;
        return (
          <button
            key={l.code}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setLang(l.code)}
            className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-left transition-all hover:-translate-y-0.5 ${
              on
                ? "border-gold text-[#FBEFD0] shadow-[0_2px_6px_rgba(94,14,24,.35)]"
                : "border-gold-dark/50 bg-parchment-light/70 text-ink hover:border-gold-dark"
            }`}
            style={on ? { background: "linear-gradient(#8A1626,#6A0F1C)" } : undefined}
          >
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold">{l.native}</span>
              <span className={`block truncate text-xs ${on ? "text-[#E9D3A0]" : "text-[#8A5A1A]"}`}>{l.english}</span>
            </span>
            {on && <Check className="size-4 shrink-0 text-gold-light" />}
          </button>
        );
      })}
    </div>
  );
}
