import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Language } from "../types";
import { LocalCache } from "../lib/localCache";
import { t as translate } from "../lib/i18n";

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: Parameters<typeof translate>[0]) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => LocalCache.getLanguage());

  const setLanguage = useCallback((next: Language) => {
    LocalCache.setLanguage(next);
    setLanguageState(next);
  }, []);

  const t = useCallback((key: Parameters<typeof translate>[0]) => translate(key, language), [language]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
