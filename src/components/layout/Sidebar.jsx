'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Home,
  ListChecks,
  ReceiptText,
  Star,
} from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { useApp } from '../../context/AppContext';
import { categories, findCalculator, calculatorsForCategory } from '../../utils/calculators';
import { CATEGORY_META } from '../calc/categoryMeta';

export default function Sidebar({ open, onClose }) {
  const { t, isBn } = useLang();
  const { favorites } = useApp();
  const pathname = usePathname() || '/';

  const linkClass = (isActive) =>
    [
      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
      isActive
        ? 'bg-accent/12 text-accent font-semibold'
        : 'text-light-muted dark:text-dark-muted hover:bg-light-border/50 hover:text-slate-900 dark:hover:bg-dark-border/50 dark:hover:text-white',
    ].join(' ');

  const isActive = (href) =>
    pathname === href ||
    pathname === `${href}/` ||
    (href !== '/' && pathname.startsWith(`${href}/`)) ||
    (href.startsWith('/calc/') && pathname.startsWith(href));

  const favCalcs = favorites.map((id) => findCalculator(id)).filter(Boolean);

  const tools = [
    { href: '/knowledge', label: t('knowledgeBase'), Icon: BookOpen },
    { href: '/smv-ops', label: isBn ? 'SMV ব্রেকডাউন' : 'SMV Breakdown', Icon: ListChecks },
    { href: '/cost-sheet', label: isBn ? 'FOB কস্ট শিট' : 'FOB Cost Sheet', Icon: ReceiptText },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {open ? (
        <div
          className="fixed inset-0 z-40 bg-black/50 animate-fade-in lg:hidden"
          onClick={onClose}
        />
      ) : null}

      {/* Sidebar — always fixed, visible on lg+ via lg:translate-x-0 */}
      <aside
        className={[
          'fixed left-0 top-16 z-40 flex h-[calc(100vh-4rem)] w-60 flex-col',
          'border-r border-light-border bg-light-surface dark:border-dark-border dark:bg-dark-surface',
          'transition-transform duration-300 ease-in-out',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        <nav className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            <Link href="/" className={linkClass(isActive('/'))} onClick={onClose}>
              <Home size={18} />
              <span>{t('home')}</span>
            </Link>
            {tools.map(({ href, label, Icon }) => (
              <Link key={href} href={href} className={linkClass(isActive(href))} onClick={onClose}>
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          <div>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-light-muted dark:text-dark-muted">
              {t('categories')}
            </p>
            <div className="space-y-0.5">
              {categories.map((cat) => {
                const meta = CATEGORY_META[cat.id];
                const Icon = meta ? meta.Icon : Home;
                const count = calculatorsForCategory(cat.id).length;
                return (
                  <Link
                    key={cat.id}
                    href={`/${cat.id}`}
                    className={linkClass(isActive(`/${cat.id}`))}
                    onClick={onClose}
                  >
                    <Icon size={17} style={{ color: meta ? meta.color : undefined }} />
                    <span className="min-w-0 flex-1 truncate">
                      {isBn ? cat.titleBn : cat.titleEn}
                    </span>
                    <span className="text-[11px] font-semibold opacity-60">{count}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Favourites section */}
        {favCalcs.length > 0 ? (
          <div className="max-h-56 shrink-0 overflow-y-auto border-t border-light-border px-3 py-4 dark:border-dark-border">
            <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-light-muted dark:text-dark-muted">
              {t('favorites')}
            </p>
            <div className="space-y-1">
              {favCalcs.map((c) => (
                <Link
                  key={c.id}
                  href={`/calc/${c.id}`}
                  onClick={onClose}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-light-muted transition-all duration-200 hover:bg-accent/10 hover:text-accent dark:text-dark-muted"
                >
                  <Star size={11} className="shrink-0 fill-accent text-accent" />
                  <span className="truncate">{isBn ? c.titleBn : c.titleEn}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </aside>
    </>
  );
}
