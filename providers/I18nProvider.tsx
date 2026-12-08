"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_LANG, LANGS, LANG_STORAGE_KEY } from "@/lib/i18n/languages";
import { getCatalog } from "@/lib/i18n/messages";
import type { MsgKey } from "@/lib/i18n/keys";

interface Ctx {
  lang: string;
  setLang: (code: string) => void;
  t: (key: MsgKey) => string;
}

const I18nContext = createContext<Ctx>({
  lang: DEFAULT_LANG,
  setLang: () => {},
  t: (k) => getCatalog(DEFAULT_LANG)[k],
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState(DEFAULT_LANG);

  // restore saved language after hydration (avoids SSR mismatch)
  useEffect(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && LANGS.some((l) => l.code === saved)) setLangState(saved);
  }, []);

  useEffect(() => {
    const meta = LANGS.find((l) => l.code === lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = meta?.rtl ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((code: string) => {
    if (!LANGS.some((l) => l.code === code)) return;
    localStorage.setItem(LANG_STORAGE_KEY, code);
    setLangState(code);
  }, []);

  const value = useMemo<Ctx>(() => {
    const cat = getCatalog(lang);
    return { lang, setLang, t: (k) => cat[k] };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
export const useT = () => useContext(I18nContext).t;
