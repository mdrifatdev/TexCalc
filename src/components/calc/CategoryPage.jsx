'use client';

import Link from 'next/link';
import { ChevronRight, CircleAlert, Star } from 'lucide-react';
import {
  calculatorsForCategory,
  categoryById,
} from '../../core/calculators';
import { useApp } from '../../context/AppContext';
import { useLang } from '../../context/LangContext';
import { CategoryIconTile, categoryColor } from './categoryMeta';
import { mutedText } from './CalcUI';

/**
 * Category landing page (Flutter category_page.dart): banner with the
 * category tint, calculator count chip, and the list of calculators in
 * that category with a favourite star on each row.
 */
export default function CategoryPage({ categoryId }) {
  const { isBn, t } = useLang();
  const { favorites, toggleFavorite, showToast } = useApp();
  const cat = categoryById(categoryId);

  if (!cat) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
        <CircleAlert size={40} className="text-red-500" />
        <p className="mt-3 text-[15px] leading-relaxed text-red-600 dark:text-red-400">
          {t('unknownCategory')}
        </p>
        <Link
          href="/"
          className="mt-5 rounded-xl border border-light-border px-4 py-2 text-sm font-bold text-accent dark:border-dark-border"
        >
          {t('home')}
        </Link>
      </div>
    );
  }

  const calcs = calculatorsForCategory(cat.id);
  const accent = categoryColor(cat.id);

  const handleFav = (id) => {
    const added = !favorites.includes(id);
    toggleFavorite(id);
    showToast(t(added ? 'addedToFavorites' : 'removedFromFavorites'));
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div
        className="flex items-center gap-3.5 rounded-[28px] border p-4"
        style={{ backgroundColor: `${accent}1f`, borderColor: `${accent}4d` }}
      >
        <CategoryIconTile categoryId={cat.id} size={60} />
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {isBn ? cat.titleBn : cat.titleEn}
          </h1>
          <p className={`mt-1 text-[13px] leading-relaxed ${mutedText}`}>
            {isBn ? cat.descBn : cat.descEn}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <span
          className="inline-flex rounded-full px-3 py-1.5 text-xs font-bold"
          style={{ backgroundColor: `${accent}24`, color: accent }}
        >
          {calcs.length} {t('calculators')}
        </span>
      </div>

      <div className="mt-4 space-y-2.5">
        {calcs.map((c) => {
          const fav = favorites.includes(c.id);
          return (
            <div
              key={c.id}
              className="flex items-center gap-2 rounded-2xl border border-light-border bg-light-surface p-2 pr-1.5 transition-colors hover:border-accent/60 dark:border-dark-border dark:bg-dark-surface"
            >
              <Link
                href={`/calc/${c.id}`}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <CategoryIconTile categoryId={c.category} size={44} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold text-slate-900 dark:text-white">
                    {isBn ? c.titleBn : c.titleEn}
                  </span>
                  <span className={`mt-0.5 block truncate text-xs ${mutedText}`}>
                    {isBn ? c.formulaBn : c.formulaEn}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => handleFav(c.id)}
                title={t('favorites')}
                aria-label={t('favorites')}
                aria-pressed={fav}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-accent/10"
              >
                <Star
                  size={21}
                  className={
                    fav
                      ? 'fill-accent text-accent'
                      : 'text-light-muted dark:text-dark-muted'
                  }
                />
              </button>
              <Link
                href={`/calc/${c.id}`}
                aria-hidden="true"
                tabIndex={-1}
                className={`inline-flex h-10 w-6 shrink-0 items-center justify-center ${mutedText}`}
              >
                <ChevronRight size={18} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
