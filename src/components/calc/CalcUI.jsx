'use client';

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  useEffect,
} from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Bug,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleAlert,
  Copy,
  MoreVertical,
  Share2,
  Star,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLang } from '../../context/LangContext';
import { relatedCalculators } from '../../utils/calculators';
import { copyText, resultsToText, sharePlainText } from '../../utils/shareText';
import { openFeedback } from '../../utils/feedback';
import { CategoryIconTile, categoryColor } from './categoryMeta';

// ─── Shared class recipes ───────────────────────────────────────────────────
export const btnPrimary =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-3 text-sm font-bold text-dark-bg transition-colors hover:bg-accent-hover disabled:pointer-events-none disabled:opacity-45';
export const btnOutline =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-light-border bg-transparent px-4 py-3 text-sm font-bold text-slate-900 transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-45 dark:border-dark-border dark:text-white';
export const btnTonal =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-accent/12 px-4 py-3 text-sm font-bold text-accent transition-colors hover:bg-accent/20 disabled:pointer-events-none disabled:opacity-45';

export const mutedText = 'text-light-muted dark:text-dark-muted';

// ─── Small presentational helpers ───────────────────────────────────────────
export function HintText({ children, className = '' }) {
  return (
    <p className={`text-[13px] leading-relaxed ${mutedText} ${className}`}>{children}</p>
  );
}

export function ErrorRow({ children }) {
  return (
    <div className="flex items-start gap-2 text-[13px] leading-relaxed text-red-600 dark:text-red-400" role="alert">
      <CircleAlert size={17} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function SectionTitle({ children, trailing }) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{children}</h2>
        <div className="mt-2 h-[3px] w-7 rounded-full bg-accent" />
      </div>
      {trailing}
    </div>
  );
}

export function CalcCard({ title, trailing, children }) {
  return (
    <section className="rounded-2xl border border-light-border bg-light-surface p-4 transition-colors dark:border-dark-border dark:bg-dark-surface md:p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="h-[18px] w-1 shrink-0 rounded bg-accent" />
        <h2 className="truncate text-base font-bold text-slate-900 dark:text-white">{title}</h2>
        {trailing ? <div className="ml-auto shrink-0">{trailing}</div> : null}
      </div>
      {children}
    </section>
  );
}

// ─── Inputs ─────────────────────────────────────────────────────────────────
export function Field({
  label,
  value,
  onChange,
  unit = '',
  error = null,
  computed = false,
  onCopy = null,
  t,
  placeholder,
  inputMode = 'decimal',
}) {
  const boxClass = computed
    ? 'border-sky-400/60 bg-sky-500/10'
    : 'border-light-border bg-light-bg focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/30 dark:border-dark-border dark:bg-dark-bg';
  return (
    <div>
      <label className="block">
        <span className="mb-1.5 block text-[13px] font-semibold leading-snug text-slate-900 dark:text-white">
          {label}
        </span>
        <span className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 transition-colors ${boxClass}`}>
          <input
            type="text"
            inputMode={inputMode}
            autoComplete="off"
            spellCheck={false}
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-light-muted dark:text-white dark:placeholder:text-dark-muted"
          />
          {unit ? (
            <span className={`shrink-0 text-sm font-semibold ${mutedText}`}>{unit}</span>
          ) : null}
          {onCopy ? (
            <button
              type="button"
              onClick={onCopy}
              title={t('copy')}
              aria-label={t('copy')}
              className="-mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-light-muted transition-colors hover:bg-accent/10 hover:text-accent dark:text-dark-muted"
            >
              <Copy size={15} />
            </button>
          ) : null}
        </span>
      </label>
      {error ? (
        <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-snug text-red-600 dark:text-red-400">
          <CircleAlert size={13} className="mt-px shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold leading-snug text-slate-900 dark:text-white">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-2xl border border-light-border bg-light-bg px-4 py-3 text-base font-semibold text-slate-900 outline-none transition-colors focus:border-accent focus:ring-1 focus:ring-accent/30 dark:border-dark-border dark:bg-dark-bg dark:text-white"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

// ─── Result card ────────────────────────────────────────────────────────────
export function ResultCard({ results, isBn, onShare = null, t }) {
  const { showToast } = useApp();
  if (!results || results.length === 0) return null;

  const handleCopy = async () => {
    const ok = await copyText(resultsToText(results, isBn));
    if (ok) showToast(t('copied'));
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-light-border bg-light-surface transition-colors dark:border-dark-border dark:bg-dark-surface">
      <div className="h-1 bg-accent/30" />
      <div className="flex items-center gap-2.5 px-4 pb-2 pt-3.5">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
          <BarChart3 size={18} />
        </span>
        <span className="flex-1 text-base font-bold text-slate-900 dark:text-white">{t('result')}</span>
        {onShare ? (
          <button
            type="button"
            onClick={onShare}
            title={t('share')}
            aria-label={t('share')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent/12 text-accent transition-colors hover:bg-accent/20"
          >
            <Share2 size={17} />
          </button>
        ) : null}
        <button
          type="button"
          onClick={handleCopy}
          title={t('copy')}
          aria-label={t('copy')}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent/12 text-accent transition-colors hover:bg-accent/20"
        >
          <Copy size={17} />
        </button>
      </div>
      <div className="px-4 pb-4">
        {results.map((r, i) => {
          const first = i === 0;
          const label = isBn ? r.bn : r.en;
          const value = isBn ? (r.valueBn ?? r.value) : r.value;
          return (
            <div
              key={`${r.en}-${i}`}
              className={`flex items-end justify-between gap-3 ${first ? 'py-2.5' : 'py-2'} ${
                !first ? 'border-t border-light-border dark:border-dark-border' : ''
              }`}
            >
              <span
                className={`min-w-0 flex-1 ${mutedText} ${first ? 'text-xs' : 'text-sm'}`}
              >
                {label}
              </span>
              <span className="flex min-w-0 max-w-[68%] flex-wrap items-baseline justify-end gap-x-1.5 text-right">
                <span
                  className={
                    first
                      ? 'break-words text-3xl font-bold leading-none text-accent sm:text-4xl'
                      : 'break-words text-xl font-bold leading-tight text-slate-900 dark:text-white'
                  }
                >
                  {value}
                </span>
                {r.unit ? (
                  <span
                    className={`font-semibold text-accent ${first ? 'text-base' : 'text-[13px]'}`}
                  >
                    {r.unit}
                  </span>
                ) : null}
              </span>
            </div>
          );
        })}
        <p className={`mt-2 text-xs ${mutedText}`}>{t('basedOnInputs')}</p>
      </div>
    </section>
  );
}

// ─── Collapsible formula box ────────────────────────────────────────────────
export const FormulaBox = forwardRef(function FormulaBox(
  { lines = [], notes = [], note = null, isBn },
  ref,
) {
  const [expanded, setExpanded] = useState(false);
  const rootRef = useRef(null);

  useImperativeHandle(ref, () => ({
    expand() {
      setExpanded(true);
    },
    expandAndReveal() {
      setExpanded(true);
      setTimeout(() => {
        if (rootRef.current) {
          rootRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 30);
    },
  }));

  return (
    <section
      ref={rootRef}
      className="w-full rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/10 to-accent/[0.03]"
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left"
      >
        <span className="h-5 w-1 shrink-0 rounded bg-accent" />
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          {isBn ? 'সূত্র' : 'Formula'}
        </span>
        {lines.length > 1 ? (
          <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-bold text-accent">
            {lines.length}
          </span>
        ) : null}
        <span className="ml-auto text-light-muted dark:text-dark-muted">
          {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </span>
      </button>
      {expanded ? (
        <div className="space-y-3 px-4 pb-4">
          {lines.map((line, i) => (
            <div key={`${line}-${i}`}>
              <p className="whitespace-pre-wrap break-words text-sm font-semibold leading-relaxed text-slate-900 dark:text-white">
                {line}
              </p>
              {notes[i] ? (
                <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>{notes[i]}</p>
              ) : null}
            </div>
          ))}
          {note ? (
            <p
              className={`border-t border-accent/20 pt-3 text-xs leading-relaxed ${mutedText}`}
            >
              {note}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
});

// ─── Page ⋮ menu ────────────────────────────────────────────────────────────
export function CalcMenu({
  shareEnabled = true,
  onShare,
  onShowFormula,
  onReportError,
  showDecimals = true,
}) {
  const { t } = useLang();
  const { decimals, setDecimals } = useApp();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const itemClass =
    'flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-slate-900 transition-colors hover:bg-light-bg disabled:pointer-events-none disabled:opacity-40 dark:text-white dark:hover:bg-dark-bg';

  const pick = (fn) => {
    setOpen(false);
    if (fn) fn();
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={t('menu')}
        aria-label={t('menu')}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-light-border text-light-muted transition-colors hover:border-accent hover:text-accent dark:border-dark-border dark:text-dark-muted"
      >
        <MoreVertical size={20} />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-1.5 w-60 overflow-hidden rounded-xl border border-light-border bg-light-surface py-1 shadow-xl dark:border-dark-border dark:bg-dark-surface"
        >
          <button
            type="button"
            role="menuitem"
            disabled={!shareEnabled}
            onClick={() => pick(onShare)}
            className={itemClass}
          >
            {t('share')}
          </button>
          <button type="button" role="menuitem" onClick={() => pick(onShowFormula)} className={itemClass}>
            {t('showFormula')}
          </button>
          <button type="button" role="menuitem" onClick={() => pick(onReportError)} className={itemClass}>
            {t('reportError')}
          </button>
          {showDecimals ? (
            <>
              <div className="my-1 h-px bg-light-border dark:bg-dark-border" />
              <div className={`px-4 py-1.5 text-xs font-bold ${mutedText}`}>{t('decimals')}</div>
              {[2, 3, 4].map((d) => (
                <button
                  key={d}
                  type="button"
                  role="menuitemradio"
                  aria-checked={decimals === d}
                  onClick={() => {
                    setOpen(false);
                    setDecimals(d);
                  }}
                  className={itemClass}
                >
                  <span className="inline-flex w-4 justify-center text-accent">
                    {decimals === d ? <Check size={15} /> : null}
                  </span>
                  <span>
                    {d} {t('decimalPlaces')}
                  </span>
                </button>
              ))}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

// ─── Calculator header (title + star + ⋮ menu) ─────────────────────────────
export function CalcHeader({ calcId, title, menuProps = {} }) {
  const { t } = useLang();
  const { isFavorite, toggleFavorite, showToast } = useApp();
  const fav = isFavorite(calcId);
  const handleFav = () => {
    toggleFavorite(calcId);
    showToast(t(!fav ? 'addedToFavorites' : 'removedFromFavorites'));
  };
  return (
    <div className="flex items-center gap-3">
      <h1 className="min-w-0 flex-1 text-xl font-bold leading-tight text-slate-900 dark:text-white md:text-2xl">
        {title}
      </h1>
      <button
        type="button"
        onClick={handleFav}
        title={t('favorites')}
        aria-label={t('favorites')}
        aria-pressed={fav}
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-light-border transition-colors hover:border-accent dark:border-dark-border"
      >
        <Star
          size={22}
          className={fav ? 'fill-accent text-accent' : 'text-light-muted dark:text-dark-muted'}
        />
      </button>
      <div className="shrink-0">
        <CalcMenu {...menuProps} />
      </div>
    </div>
  );
}

// ─── Related calculators ────────────────────────────────────────────────────
export function RelatedList({ currentId }) {
  const { isBn, t } = useLang();
  const related = relatedCalculators(currentId);
  if (related.length === 0) return null;
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <span className="h-[18px] w-1 rounded bg-accent" />
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          {t('relatedCalculators')}
        </h2>
      </div>
      <div className="space-y-1">
        {related.map((c) => (
          <Link
            key={c.id}
            href={`/calc/${c.id}`}
            className="flex items-center gap-3 rounded-xl px-1 py-1.5 transition-colors hover:bg-light-border/40 dark:hover:bg-dark-border/40"
          >
            <CategoryIconTile categoryId={c.category} size={40} />
            <span className="min-w-0 flex-1 text-sm font-semibold text-slate-900 dark:text-white">
              {isBn ? c.titleBn : c.titleEn}
            </span>
            <ChevronRight size={20} className={mutedText} />
          </Link>
        ))}
      </div>
    </section>
  );
}

// ─── Category chip for the Calculate card header ────────────────────────────
export function CategoryChip({ category }) {
  const { isBn } = useLang();
  if (!category) return null;
  const color = categoryColor(category.id);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold"
      style={{ backgroundColor: `${color}24`, color }}
    >
      <CategoryIconTile categoryId={category.id} size={16} className="!rounded-md" />
      {isBn ? category.titleBn : category.titleEn}
    </span>
  );
}

// ─── Report a wrong formula link ────────────────────────────────────────────
export function ReportErrorLink({ calculatorName, details }) {
  const { isBn, t } = useLang();
  const { showToast } = useApp();
  return (
    <button
      type="button"
      onClick={() =>
        openFeedback({
          calculatorName,
          details,
          isBn,
          t,
          onFail: showToast,
        })
      }
      className="inline-flex min-h-12 items-center gap-2 self-start rounded-xl px-1 text-sm font-bold text-accent transition-opacity hover:opacity-80"
    >
      <Bug size={18} />
      {t('reportError')}
    </button>
  );
}

// ─── Sticky bottom action bar ───────────────────────────────────────────────
export function BottomBar({ children }) {
  return (
    <div className="sticky bottom-0 z-20 mt-5 rounded-2xl border border-light-border bg-light-surface/95 p-3 shadow-lg backdrop-blur-md transition-colors dark:border-dark-border dark:bg-dark-surface/95">
      {children}
    </div>
  );
}

// ─── Result card share helper for pages ─────────────────────────────────────
export function useShareToast() {
  const { t } = useLang();
  const { showToast } = useApp();
  return async (title, text) => {
    const outcome = await sharePlainText(title, text);
    if (outcome === 'shared') showToast(t('shared'));
    else if (outcome === 'copied') showToast(t('copied'));
  };
}
