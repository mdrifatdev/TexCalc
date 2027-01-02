'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calculator,
  History,
  Search,
  Star,
  WifiOff,
  Zap,
} from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { markIntroSeen } from '../../utils/storage';

function FeatureRow({ icon: Icon, label }) {
  return (
    <div className="flex w-full items-center gap-3 rounded-2xl border border-light-border bg-light-surface px-4 py-3 dark:border-dark-border dark:bg-dark-surface">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
        <Icon size={19} />
      </span>
      <span className="min-w-0 flex-1 text-sm font-semibold text-slate-900 dark:text-white">
        {label}
      </span>
    </div>
  );
}

function SlideShell({ icon: Icon, title, body, children }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-6 text-center animate-fade-in">
      <span className="inline-flex h-24 w-24 items-center justify-center rounded-[28px] bg-accent/15 text-accent">
        <Icon size={46} strokeWidth={2} />
      </span>
      <h1 className="mt-6 text-2xl font-bold leading-snug text-slate-900 dark:text-white">
        {title}
      </h1>
      <p className={`mt-2 max-w-sm text-[15px] leading-relaxed ${'text-light-muted dark:text-dark-muted'}`}>
        {body}
      </p>
      <div className="mt-6 w-full max-w-sm">{children}</div>
    </div>
  );
}

/**
 * Three-slide first-run introduction (Flutter intro_page.dart):
 * language choice on slide 1, live-results / offline highlights on
 * slide 2, search / favourites / history on slide 3. Finishing stores
 * `texcalc-intro-seen` and lands on the home dashboard.
 */
export default function IntroPage() {
  const { isBn, setLang, t } = useLang();
  const router = useRouter();
  const [page, setPage] = useState(0);

  const finish = () => {
    markIntroSeen();
    router.replace('/');
  };

  const next = () => {
    if (page < 2) setPage(page + 1);
    else finish();
  };

  return (
    <div className="flex min-h-screen flex-col bg-light-bg font-sans text-slate-900 transition-colors dark:bg-dark-bg dark:text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col">
        <div className="flex h-16 items-center justify-end px-4">
          {page < 2 ? (
            <button
              type="button"
              onClick={finish}
              className="min-h-12 rounded-xl px-4 text-sm font-bold text-accent transition-opacity hover:opacity-80"
            >
              {t('introSkip')}
            </button>
          ) : null}
        </div>

        {page === 0 ? (
          <SlideShell icon={Calculator} title={t('introTitle1')} body={t('introBody1')}>
            <div className="text-left">
              <p className="text-base font-bold text-slate-900 dark:text-white">
                {t('introLanguage')}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {[
                  { code: 'bn', label: 'বাংলা' },
                  { code: 'en', label: 'English' },
                ].map((opt) => {
                  const selected = (opt.code === 'bn') === isBn;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLang(opt.code)}
                      aria-pressed={selected}
                      className={`min-h-12 rounded-2xl border px-4 py-3 text-base font-bold transition-colors ${
                        selected
                          ? 'border-accent bg-accent/12 text-accent'
                          : 'border-light-border bg-light-surface text-slate-900 hover:border-accent dark:border-dark-border dark:bg-dark-surface dark:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </SlideShell>
        ) : null}

        {page === 1 ? (
          <SlideShell icon={Zap} title={t('introTitle2')} body={t('introBody2')}>
            <div className="space-y-3">
              <FeatureRow
                icon={Calculator}
                label={`${isBn ? '৬৭' : '67'} ${t('calculators')}`}
              />
              <FeatureRow
                icon={Zap}
                label={isBn ? 'টাইপ করলেই লাইভ ফলাফল' : 'Live results as you type'}
              />
              <FeatureRow icon={WifiOff} label={t('offlineWorks')} />
            </div>
          </SlideShell>
        ) : null}

        {page === 2 ? (
          <SlideShell icon={Search} title={t('introTitle3')} body={t('introBody3')}>
            <div className="space-y-3">
              <FeatureRow
                icon={Search}
                label={isBn ? 'সার্চ ট্যাবে লিখে খুঁজুন' : 'Search from the Search tab'}
              />
              <FeatureRow
                icon={Star}
                label={isBn ? 'তারকা চাপলে প্রিয়তে যাবে' : 'Tap the star to favourite'}
              />
              <FeatureRow
                icon={History}
                label={isBn ? 'ইতিহাস থেকে আবার খুলুন' : 'Reopen from history'}
              />
            </div>
          </SlideShell>
        ) : null}

        <div className="px-6 pb-8">
          <div className="flex justify-center gap-2">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === page ? 'w-6 bg-accent' : 'w-2 bg-light-muted/40 dark:bg-dark-muted/40'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            className="mt-4 min-h-12 w-full rounded-2xl bg-accent px-4 py-3 text-base font-bold text-dark-bg transition-colors hover:bg-accent-hover"
          >
            {page < 2 ? t('introNext') : t('introStart')}
          </button>
        </div>
      </div>
    </div>
  );
}
