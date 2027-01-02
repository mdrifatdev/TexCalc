'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  ChevronRight,
  Filter,
  History as HistoryIcon,
  Home as HomeIcon,
  Search,
  SearchX,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  calculators,
  categories,
  calculatorsForCategory,
  findCalculator,
  searchCalculators,
  popularCalculators,
  categoryById,
} from '../utils/calculators';
import { knowledgeBaseTerms } from '../core/kbTerms';
import { KEYS, isIntroSeen, setRestoreInputs } from '../utils/storage';
import { useApp } from '../context/AppContext';
import { useLang } from '../context/LangContext';
import { CategoryIconTile } from '../components/calc/categoryMeta';
import { mutedText } from '../components/calc/CalcUI';

// ─── Shared bits ────────────────────────────────────────────────────────────
function Heading({ title, trailing = null }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
        <div className="mt-2 h-[3px] w-7 rounded-full bg-accent" />
      </div>
      {trailing}
    </div>
  );
}

function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent">
        <Icon size={30} />
      </span>
      <p className="mt-4 text-base font-bold text-slate-900 dark:text-white">{title}</p>
      {subtitle ? (
        <p className={`mt-1.5 max-w-sm text-[13px] leading-relaxed ${mutedText}`}>{subtitle}</p>
      ) : null}
    </div>
  );
}

function CalcTile({ def, showDesc = false, onOpen = null }) {
  const { isBn, t } = useLang();
  const { favorites, toggleFavorite, showToast } = useApp();
  const fav = favorites.includes(def.id);
  const cat = categoryById(def.category);
  const handleFav = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(def.id);
    showToast(t(!fav ? 'addedToFavorites' : 'removedFromFavorites'));
  };
  const subtitle = showDesc && cat
    ? `${isBn ? cat.titleBn : cat.titleEn} • ${isBn ? cat.descBn : cat.descEn}`
    : cat
      ? isBn
        ? cat.titleBn
        : cat.titleEn
      : '';
  return (
    <div className="mb-2 flex items-center gap-2 rounded-2xl border border-light-border bg-light-surface p-2 pr-1.5 transition-colors hover:border-accent/60 dark:border-dark-border dark:bg-dark-surface">
      <Link
        href={`/calc/${def.id}`}
        onClick={() => {
          if (onOpen) onOpen(def);
        }}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <CategoryIconTile categoryId={def.category} size={44} />
        <span className="min-w-0 flex-1">
          <span className="block pr-2 text-[15px] font-bold leading-snug text-slate-900 dark:text-white">
            {isBn ? def.titleBn : def.titleEn}
          </span>
          <span
            className={`mt-0.5 block text-xs leading-snug ${mutedText} ${
              showDesc ? 'line-clamp-2' : 'truncate'
            }`}
          >
            {subtitle}
          </span>
        </span>
      </Link>
      <button
        type="button"
        onClick={handleFav}
        title={t('favorites')}
        aria-label={t('favorites')}
        aria-pressed={fav}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-accent/10"
      >
        <Star
          size={21}
          className={fav ? 'fill-accent text-accent' : 'text-light-muted dark:text-dark-muted'}
        />
      </button>
    </div>
  );
}

function HistoryTile({ entry, index }) {
  const { isBn, t } = useLang();
  const { removeHistoryAt, showToast } = useApp();
  const router = useRouter();
  const open = () => {
    if (!findCalculator(entry.calcId)) {
      showToast(t('noResults'));
      return;
    }
    setRestoreInputs(entry.calcId, entry.inputs);
    router.push(`/calc/${entry.calcId}`);
  };
  return (
    <div className="mb-2 flex items-center gap-1 rounded-2xl border border-light-border bg-light-surface p-2 transition-colors hover:border-accent/60 dark:border-dark-border dark:bg-dark-surface">
      <button type="button" onClick={open} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
          <HistoryIcon size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-bold text-slate-900 dark:text-white">
            {entry.title}
          </span>
          <span className={`mt-0.5 block truncate text-xs ${mutedText}`}>{entry.summary}</span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => removeHistoryAt(index)}
        title={isBn ? 'সরান' : 'Remove'}
        aria-label={isBn ? 'সরান' : 'Remove'}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-light-muted transition-colors hover:bg-red-500/10 hover:text-red-500 dark:text-dark-muted"
      >
        <Trash2 size={18} />
      </button>
      <button
        type="button"
        onClick={open}
        aria-label={isBn ? 'খুলুন' : 'Open'}
        className={`inline-flex h-10 w-6 shrink-0 items-center justify-center ${mutedText}`}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

function SearchField({ query, onQuery, hasFilter, onFilter, onSubmit, inputRef = null, autoFocus = false }) {
  const { t } = useLang();
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-light-border bg-light-surface px-3 py-2 transition-colors focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/30 dark:border-dark-border dark:bg-dark-surface">
      <Search size={18} className="shrink-0 text-accent" />
      <input
        ref={inputRef}
        type="text"
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => onQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onSubmit) onSubmit(query);
        }}
        placeholder={t('searchHint')}
        aria-label={t('searchHint')}
        className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-slate-900 outline-none placeholder:text-light-muted dark:text-white dark:placeholder:text-dark-muted"
      />
      <button
        type="button"
        onClick={onFilter}
        title={t('filter')}
        aria-label={t('filter')}
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-accent/10 ${
          hasFilter ? 'text-accent' : 'text-light-muted dark:text-dark-muted'
        }`}
      >
        <Filter size={18} />
      </button>
      {query !== '' ? (
        <button
          type="button"
          onClick={() => onQuery('')}
          title={t('clear')}
          aria-label={t('clear')}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-light-muted transition-colors hover:bg-accent/10 dark:text-dark-muted"
        >
          <X size={18} />
        </button>
      ) : null}
    </div>
  );
}

function ActiveFilterChip({ categoryId, onClear }) {
  const { isBn } = useLang();
  const cat = categoryById(categoryId);
  if (!cat) return null;
  return (
    <div className="mt-2">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 py-1 pl-3 pr-1 text-xs font-bold text-accent">
        <Filter size={13} />
        {isBn ? cat.titleBn : cat.titleEn}
        <button
          type="button"
          onClick={onClear}
          aria-label="clear filter"
          className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-accent/20"
        >
          <X size={13} />
        </button>
      </span>
    </div>
  );
}

function CategoryFilterSheet({ current, onPick, onClose }) {
  const { isBn, t } = useLang();
  const options = [{ id: null, label: t('allCategories') }, ...categories.map((c) => ({
    id: c.id,
    label: isBn ? c.titleBn : c.titleEn,
  }))];
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="close"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 animate-fade-in"
      />
      <div className="relative max-h-[72vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-light-border bg-light-surface p-4 pb-6 shadow-2xl animate-fade-up dark:border-dark-border dark:bg-dark-surface sm:rounded-3xl">
        <p className="mb-2 px-1 text-base font-bold text-slate-900 dark:text-white">
          {t('filterByCategory')}
        </p>
        <div className="space-y-0.5">
          {options.map((opt) => {
            const selected = opt.id === current;
            return (
              <button
                key={opt.id ?? 'all'}
                type="button"
                onClick={() => {
                  onPick(opt.id);
                  onClose();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-light-bg dark:hover:bg-dark-bg"
              >
                {opt.id === null ? (
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-accent/12 text-accent">
                    <Filter size={17} />
                  </span>
                ) : (
                  <CategoryIconTile categoryId={opt.id} size={36} />
                )}
                <span
                  className={`min-w-0 flex-1 truncate text-[15px] text-slate-900 dark:text-white ${
                    selected ? 'font-bold' : 'font-normal'
                  }`}
                >
                  {opt.label}
                </span>
                {selected ? <Check size={18} className="shrink-0 text-accent" /> : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Home tab ───────────────────────────────────────────────────────────────
function HomeTab() {
  const { isBn, t } = useLang();
  const { history, addRecentSearch } = useApp();
  const [query, setQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const categoriesRef = useRef(null);
  const inputRef = useRef(null);

  const q = query.trim().toLowerCase();
  const searchResults = searchCalculators(query, filterCategory);
  const showResults = q !== '' || filterCategory !== null;
  const popular = popularCalculators(history.map((h) => h.calcId));

  const recordSearch = (text) => {
    addRecentSearch(text);
  };

  // Selecting a result from a Home-tab search records the query as a
  // recent search (matches the "search → tap result" flow on mobile).
  const openCalc = () => {
    if (q.length > 0) recordSearch(query);
  };

  return (
    <div>
      <div className="animate-fade-up">
        <h1 className="text-[22px] font-bold leading-tight text-slate-900 dark:text-white">
          {t('dashboardGreeting')}
        </h1>
        <p className={`mt-1 text-sm ${mutedText}`}>{t('dashboardSubtitle')}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-border/60 px-3 py-2 text-xs font-bold text-slate-900 dark:bg-dark-surface dark:text-white">
            <Calculator size={16} className="text-accent" />
            {calculators.length} {t('calculators')}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 size={13} />
            {t('offlineShort')}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <SearchField
          query={query}
          onQuery={setQuery}
          hasFilter={filterCategory !== null}
          onFilter={() => setFilterOpen(true)}
          onSubmit={recordSearch}
          inputRef={inputRef}
        />
        {filterCategory !== null ? (
          <ActiveFilterChip categoryId={filterCategory} onClear={() => setFilterCategory(null)} />
        ) : null}
      </div>

      <div className="mt-5">
        {showResults ? (
          searchResults.length === 0 ? (
            <EmptyState icon={SearchX} title={t('noResults')} subtitle={t('searchHint')} />
          ) : (
            <>
              <p className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">
                {searchResults.length} {t('calculators')}
              </p>
              {searchResults.map((c) => (
                <CalcTile key={c.id} def={c} showDesc onOpen={openCalc} />
              ))}
            </>
          )
        ) : (
          <>
            <Heading
              title={t('popular')}
              trailing={
                <button
                  type="button"
                  onClick={() =>
                    categoriesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="inline-flex items-center gap-0.5 rounded-xl px-2 py-2 text-sm font-bold text-accent transition-opacity hover:opacity-80"
                >
                  {t('seeAll')}
                  <ChevronRight size={17} />
                </button>
              }
            />
            {popular.map((c) => (
              <CalcTile key={c.id} def={c} />
            ))}

            <div ref={categoriesRef} className="mt-5 scroll-mt-20">
              <Heading title={t('categories')} />
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {categories.map((cat, i) => {
                  const count = calculatorsForCategory(cat.id).length;
                  return (
                    <Link
                      key={cat.id}
                      href={`/${cat.id}`}
                      className="flex flex-col items-center justify-center rounded-2xl border border-light-border bg-light-surface px-2 py-3.5 text-center transition-all hover:border-accent/60 hover:shadow-md dark:border-dark-border dark:bg-dark-surface animate-fade-up"
                      style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
                    >
                      <CategoryIconTile categoryId={cat.id} size={56} />
                      <span className="mt-2 line-clamp-2 text-[13px] font-bold leading-snug text-slate-900 dark:text-white">
                        {isBn ? cat.titleBn : cat.titleEn}
                      </span>
                      <span className="mt-1 text-[11px] font-semibold text-accent">
                        {count} {t('calculators')}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <Link
              href="/knowledge"
              className="mt-5 flex items-center gap-3.5 rounded-[28px] border border-accent/30 bg-accent/10 p-4 transition-colors hover:bg-accent/15"
            >
              <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                <BookOpen size={28} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-bold text-slate-900 dark:text-white">
                  {t('knowledgeBase')}
                </span>
                <span className={`mt-1 block text-[13px] leading-relaxed ${mutedText}`}>
                  {knowledgeBaseTerms.length} {t('kbTerms')} • {t('kbSubtitle')}
                </span>
              </span>
              <ChevronRight size={20} className={`shrink-0 ${mutedText}`} />
            </Link>
          </>
        )}
      </div>

      {filterOpen ? (
        <CategoryFilterSheet
          current={filterCategory}
          onPick={setFilterCategory}
          onClose={() => setFilterOpen(false)}
        />
      ) : null}
    </div>
  );
}

// ─── Search tab ─────────────────────────────────────────────────────────────
function SearchTab({ isActive }) {
  const { t } = useLang();
  const {
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
  } = useApp();
  const [query, setQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isActive) {
      const id = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [isActive]);

  const q = query.trim().toLowerCase();
  const searchResults = searchCalculators(query, filterCategory);
  const showResults = q !== '' || filterCategory !== null;

  return (
    <div>
      <Heading title={t('search')} />
      <SearchField
        query={query}
        onQuery={setQuery}
        hasFilter={filterCategory !== null}
        onFilter={() => setFilterOpen(true)}
        onSubmit={addRecentSearch}
        inputRef={inputRef}
      />
      {filterCategory !== null ? (
        <ActiveFilterChip categoryId={filterCategory} onClear={() => setFilterCategory(null)} />
      ) : null}

      <div className="mt-6">
        {!showResults ? (
          <>
            {recentSearches.length > 0 ? (
              <>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t('recentSearches')}
                  </p>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="rounded-lg px-2 py-1 text-sm font-bold text-accent transition-opacity hover:opacity-80"
                  >
                    {t('clear')}
                  </button>
                </div>
                <div className="mb-6 flex flex-wrap gap-2">
                  {recentSearches.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setQuery(s)}
                      className="rounded-full border border-light-border bg-light-surface px-3 py-1.5 text-sm text-slate-900 transition-colors hover:border-accent hover:text-accent dark:border-dark-border dark:bg-dark-surface dark:text-white"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
            <EmptyState icon={Search} title={t('search')} subtitle={t('searchStart')} />
          </>
        ) : searchResults.length === 0 ? (
          <EmptyState icon={SearchX} title={t('noResults')} subtitle={t('searchHint')} />
        ) : (
          <>
            <p className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
              {searchResults.length} {t('calculators')}
            </p>
            {searchResults.map((c) => (
              <CalcTile
                key={c.id}
                def={c}
                showDesc
                onOpen={() => {
                  if (q.length > 0) addRecentSearch(query);
                }}
              />
            ))}
          </>
        )}
      </div>

      {filterOpen ? (
        <CategoryFilterSheet
          current={filterCategory}
          onPick={setFilterCategory}
          onClose={() => setFilterOpen(false)}
        />
      ) : null}
    </div>
  );
}

// ─── Favourites tab ─────────────────────────────────────────────────────────
function FavoritesTab() {
  const { t } = useLang();
  const { favorites } = useApp();
  const favCalcs = calculators.filter((c) => favorites.includes(c.id));
  return (
    <div>
      <Heading title={t('favorites')} />
      {favCalcs.length === 0 ? (
        <EmptyState icon={Star} title={t('noFavorites')} subtitle={t('noFavoritesHint')} />
      ) : (
        favCalcs.map((c) => <CalcTile key={c.id} def={c} />)
      )}
    </div>
  );
}

// ─── History tab ────────────────────────────────────────────────────────────
function HistoryTab() {
  const { t } = useLang();
  const { history, clearHistory } = useApp();
  return (
    <div>
      <Heading
        title={t('history')}
        trailing={
          history.length > 0 ? (
            <button
              type="button"
              onClick={clearHistory}
              className="rounded-xl px-3 py-2 text-sm font-bold text-accent transition-opacity hover:opacity-80"
            >
              {t('clear')}
            </button>
          ) : null
        }
      />
      {history.length === 0 ? (
        <EmptyState icon={HistoryIcon} title={t('noHistory')} subtitle={t('noHistoryHint')} />
      ) : (
        history.map((h, i) => <HistoryTile key={`${h.at}-${h.calcId}-${i}`} entry={h} index={i} />)
      )}
    </div>
  );
}

// ─── Home shell with the four tabs ──────────────────────────────────────────
const TABS = [
  { id: 'home', labelKey: 'home', Icon: HomeIcon },
  { id: 'favorites', labelKey: 'tabFavorites', Icon: Star },
  { id: 'history', labelKey: 'tabHistory', Icon: HistoryIcon },
  { id: 'search', labelKey: 'search', Icon: Search },
];

export default function Home() {
  const { t } = useLang();
  const { showToast } = useApp();
  const router = useRouter();
  const [tab, setTab] = useState('home');
  const [ready, setReady] = useState(false);

  // First-run intro gate + the one-time offline message.
  useEffect(() => {
    if (!isIntroSeen()) {
      router.replace('/intro');
      return;
    }
    /* eslint-disable react-hooks/set-state-in-effect */
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    try {
      if (localStorage.getItem(KEYS.offlineSeen) !== 'true') {
        localStorage.setItem(KEYS.offlineSeen, 'true');
        showToast(t('offlineMsg'));
      }
    } catch {
      // storage unavailable — skip the one-time message
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!ready) return null;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 grid grid-cols-4 gap-1 rounded-2xl border border-light-border bg-light-surface p-1 dark:border-dark-border dark:bg-dark-surface">
        {TABS.map(({ id, labelKey, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[12px] font-semibold transition-colors sm:text-[13px] ${
                active
                  ? 'bg-accent/15 text-accent'
                  : 'text-light-muted hover:text-slate-900 dark:text-dark-muted dark:hover:text-white'
              }`}
            >
              <Icon size={17} className={active && id === 'favorites' ? 'fill-accent' : ''} />
              <span className="truncate">{t(labelKey)}</span>
            </button>
          );
        })}
      </div>

      <div className={tab === 'home' ? '' : 'hidden'}>
        <HomeTab />
      </div>
      <div className={tab === 'favorites' ? '' : 'hidden'}>
        <FavoritesTab />
      </div>
      <div className={tab === 'history' ? '' : 'hidden'}>
        <HistoryTab />
      </div>
      <div className={tab === 'search' ? '' : 'hidden'}>
        <SearchTab isActive={tab === 'search'} />
      </div>
    </div>
  );
}
