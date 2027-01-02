'use client';

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { translations } from '../utils/lang';

const LangContext = createContext(null);

const STORAGE_KEY = 'texcalc-lang';

export function LangProvider({ children }) {
  const [lang, setLangState] = useState('bn');

  // Restore browser-only state after hydration so server and client markup match.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'bn' || saved === 'en') setLangState(saved);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  /** Sets the language explicitly (header toggle + first-run intro choice). */
  const setLang = useCallback((next) => {
    const v = next === 'en' ? 'en' : 'bn';
    try {
      localStorage.setItem(STORAGE_KEY, v);
    } catch {
      // ignore
    }
    setLangState(v);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'bn' ? 'en' : 'bn';
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // t(key) — returns the translated string for the current language
  const t = useCallback(
    (key) => translations[lang]?.[key] ?? translations.en?.[key] ?? key,
    [lang],
  );

  const value = useMemo(
    () => ({ lang, isBn: lang === 'bn', setLang, toggleLang, t }),
    [lang, setLang, toggleLang, t],
  );

  return (
    <LangContext.Provider value={value}>
      {children}
    </LangContext.Provider>
  );
}

// Custom hook for consuming language context
export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LangProvider');
  return ctx;
}
