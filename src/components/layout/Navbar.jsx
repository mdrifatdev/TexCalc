'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  CheckCircle2,
  Mail,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLang } from '../../context/LangContext';
import { useApp } from '../../context/AppContext';
import { searchCalculators, categoryById } from '../../utils/calculators';
import { openFeedback } from '../../utils/feedback';

export default function Navbar({ sidebarOpen, setSidebarOpen }) {
  const { theme, toggleTheme } = useTheme();
  const { t, toggleLang, lang, isBn } = useLang();
  const { addRecentSearch, showToast } = useApp();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [showDrop, setShowDrop] = useState(false);
  const searchRef = useRef(null);

  const trimmed = query.trim();
  const results = trimmed.length > 0 ? searchCalculators(query, null).slice(0, 6) : [];

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDrop(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (calc) => {
    addRecentSearch(query);
    setQuery('');
    setShowDrop(false);
    router.push(`/calc/${calc.id}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setShowDrop(false);
      return;
    }
    if (e.key === 'Enter' && trimmed.length > 0) {
      addRecentSearch(query);
      setShowDrop(false);
      if (results.length > 0) {
        setQuery('');
        router.push(`/calc/${results[0].id}`);
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center gap-3 border-b border-light-border bg-light-surface/90 px-4 backdrop-blur-md transition-colors duration-200 dark:border-dark-border dark:bg-dark-surface/90 md:px-6">
      {/* Hamburger (mobile) */}
      <button
        type="button"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="rounded-lg p-2 text-light-muted transition-colors hover:text-accent dark:text-dark-muted lg:hidden"
        aria-label={t('menu')}
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Logo */}
      <Link href="/" className="flex shrink-0 items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-dark-bg">
          <svg className="h-5 w-5" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 9 h14 v2.5 H9 z" fill="currentColor" />
            <path d="M9 20.5 h14 v2.5 H9 z" fill="currentColor" />
            <rect x="14.5" y="11" width="3" height="10" fill="currentColor" opacity="0.4" />
            <path d="M10 12.5 C 13 11, 19 14, 22 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M10 14.5 C 13 13, 19 16, 22 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M10 16.5 C 13 15, 19 18, 22 16.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M10 18.5 C 13 17, 19 20, 22 18.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <line x1="7" y1="23" x2="25" y2="5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" opacity="0.8" />
            <line x1="7" y1="5" x2="25" y2="23" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" opacity="0.8" />
          </svg>
        </div>
        <span className="flex flex-col leading-tight">
          <span className="text-lg font-bold text-slate-900 transition-colors duration-200 dark:text-white">
            TexCalc
          </span>
          <span className="hidden text-[10px] font-medium text-light-muted dark:text-dark-muted xl:block">
            {t('appTagline')}
          </span>
        </span>
      </Link>

      {/* Search bar */}
      <div ref={searchRef} className="relative hidden max-w-sm flex-1 sm:block">
        <div className="flex items-center gap-2 rounded-xl border border-light-border bg-light-bg px-3 py-2 transition-colors duration-200 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/30 dark:border-dark-border dark:bg-dark-bg">
          <Search size={15} className="shrink-0 text-accent" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDrop(true);
            }}
            onFocus={() => setShowDrop(true)}
            onKeyDown={handleKeyDown}
            placeholder={t('searchHint')}
            aria-label={t('searchHint')}
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-light-muted dark:text-white dark:placeholder:text-dark-muted"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setShowDrop(false);
              }}
              aria-label={t('clear')}
            >
              <X size={14} className="text-light-muted hover:text-accent dark:text-dark-muted" />
            </button>
          ) : null}
        </div>

        {/* Dropdown */}
        {showDrop && trimmed.length > 0 ? (
          <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-light-border bg-light-surface shadow-xl dark:border-dark-border dark:bg-dark-surface">
            {results.length > 0 ? (
              results.map((c) => {
                const cat = categoryById(c.category);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelect(c)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors duration-150 hover:bg-light-bg dark:hover:bg-dark-bg"
                  >
                    <span className="shrink-0 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">
                      {cat ? (isBn ? cat.titleBn : cat.titleEn) : c.category}
                    </span>
                    <span className="truncate text-slate-900 dark:text-white">
                      {isBn ? c.titleBn : c.titleEn}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="px-4 py-3 text-sm text-light-muted dark:text-dark-muted">
                {t('noResults')}
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Right: KB + offline + lang + theme + feedback */}
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <Link
          href="/knowledge"
          title={t('knowledgeBase')}
          className="hidden items-center gap-1.5 rounded-lg border border-light-border px-2.5 py-1.5 text-xs font-semibold text-light-muted transition-all duration-200 hover:border-accent hover:text-accent dark:border-dark-border dark:text-dark-muted md:inline-flex"
        >
          <BookOpen size={15} />
          <span className="hidden xl:inline">{t('knowledgeBase')}</span>
        </Link>
        <span
          title={t('offlineWorks')}
          className="hidden items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 lg:inline-flex"
        >
          <CheckCircle2 size={14} />
          {t('offlineShort')}
        </span>
        <button
          type="button"
          onClick={toggleLang}
          title={lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
          className="rounded-lg border border-light-border px-2.5 py-1.5 text-xs font-semibold text-light-muted transition-all duration-200 hover:border-accent hover:text-accent dark:border-dark-border dark:text-dark-muted"
        >
          {lang === 'bn' ? 'EN' : 'বাং'}
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-lg border border-light-border p-2 text-light-muted transition-all duration-200 hover:border-accent hover:text-accent dark:border-dark-border dark:text-dark-muted"
          aria-label={t('darkMode')}
          title={t('darkMode')}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button
          type="button"
          onClick={() => openFeedback({ t, onFail: showToast })}
          className="hidden rounded-lg border border-light-border p-2 text-light-muted transition-all duration-200 hover:border-accent hover:text-accent dark:border-dark-border dark:text-dark-muted sm:inline-flex"
          aria-label={t('feedback')}
          title={t('feedback')}
        >
          <Mail size={18} />
        </button>
      </div>
    </header>
  );
}
