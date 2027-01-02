'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calculator, ChevronDown, ChevronUp, Search, SearchX, X } from 'lucide-react';
import {
  kbCategories,
  knowledgeBaseTerms,
  searchKbTerms,
  kbCategoryTitle,
} from '../../core/kbTerms';
import { useLang } from '../../context/LangContext';
import { mutedText } from '../calc/CalcUI';

function DefinitionBlock({ label, text }) {
  return (
    <div>
      <p className="text-xs font-bold text-accent">{label}</p>
      <p className="mt-0.5 text-sm leading-relaxed text-slate-900 dark:text-white">{text}</p>
    </div>
  );
}

/**
 * Offline textile glossary (Flutter knowledge_base_page.dart): search
 * over all 249 terms, a horizontal category chip row, and cards that
 * expand in place to show the definition in both Bangla and English
 * plus the linked calculator (when there is one).
 */
export default function KnowledgeBasePage() {
  const { isBn, t } = useLang();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null);
  const [expanded, setExpanded] = useState(() => new Set());

  const results = useMemo(() => searchKbTerms(query, category), [query, category]);

  const toggle = (id) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const chipClass = (selected) =>
    [
      'shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-bold transition-colors',
      selected
        ? 'border-accent bg-accent text-dark-bg'
        : 'border-light-border bg-light-surface text-slate-900 hover:border-accent dark:border-dark-border dark:bg-dark-surface dark:text-white',
    ].join(' ');

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t('knowledgeBase')}</h1>
      <p className={`mt-1 text-sm ${mutedText}`}>
        {knowledgeBaseTerms.length} {t('kbTerms')} • {t('kbSubtitle')}
      </p>

      <div className="mt-4 flex items-center gap-2 rounded-2xl border border-light-border bg-light-surface px-3 py-2 transition-colors focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/30 dark:border-dark-border dark:bg-dark-surface">
        <Search size={18} className="shrink-0 text-accent" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('kbSearchHint')}
          aria-label={t('kbSearchHint')}
          className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-slate-900 outline-none placeholder:text-light-muted dark:text-white dark:placeholder:text-dark-muted"
        />
        {query !== '' ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            title={t('clear')}
            aria-label={t('clear')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-light-muted transition-colors hover:bg-accent/10 dark:text-dark-muted"
          >
            <X size={18} />
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategory(null)}
          className={chipClass(category === null)}
        >
          {t('allCategories')}
        </button>
        {kbCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory((prev) => (prev === cat.id ? null : cat.id))}
            className={chipClass(category === cat.id)}
          >
            {isBn ? cat.titleBn : cat.titleEn}
          </button>
        ))}
      </div>

      <p className="mb-2 mt-3 text-sm font-semibold text-slate-900 dark:text-white">
        {results.length} {t('kbTerms')}
      </p>

      {results.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            <SearchX size={30} />
          </span>
          <p className="mt-4 text-base font-bold text-slate-900 dark:text-white">
            {t('noResults')}
          </p>
          <p className={`mt-1.5 text-[13px] ${mutedText}`}>{t('kbSearchHint')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((term) => {
            const open = expanded.has(term.id);
            return (
              <div
                key={term.id}
                className="rounded-2xl border border-light-border bg-light-surface transition-colors hover:border-accent/50 dark:border-dark-border dark:bg-dark-surface"
              >
                <button
                  type="button"
                  onClick={() => toggle(term.id)}
                  aria-expanded={open}
                  className="flex w-full items-start gap-2 px-4 pb-2 pt-3 text-left"
                >
                  <span className="min-w-0 flex-1 text-base font-semibold leading-snug text-slate-900 dark:text-white">
                    {isBn ? term.termBn : term.termEn}
                  </span>
                  <span className={`mt-0.5 shrink-0 ${mutedText}`}>
                    {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </span>
                </button>
                {!open ? (
                  <p className={`line-clamp-2 px-4 pb-3 text-[13px] leading-relaxed ${mutedText}`}>
                    {isBn ? term.definitionBn : term.definitionEn}
                  </p>
                ) : (
                  <div className="space-y-2.5 px-4 pb-4">
                    <DefinitionBlock label="বাংলা" text={term.definitionBn} />
                    <DefinitionBlock label="English" text={term.definitionEn} />
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="rounded-full bg-accent/12 px-2.5 py-1 text-xs font-bold text-accent">
                        {kbCategoryTitle(term.category, isBn)}
                      </span>
                      {term.relatedCalcId ? (
                        <Link
                          href={`/calc/${term.relatedCalcId}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-light-border px-3 py-2 text-xs font-bold text-accent transition-colors hover:border-accent dark:border-dark-border"
                        >
                          <Calculator size={16} />
                          {t('openCalculator')}
                        </Link>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
