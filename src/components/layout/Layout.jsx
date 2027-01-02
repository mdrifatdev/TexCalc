'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Mail } from 'lucide-react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useLang } from '../../context/LangContext';
import { useApp } from '../../context/AppContext';
import { openFeedback } from '../../utils/feedback';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useLang();
  const { toast, dismissToast, showToast } = useApp();
  const pathname = usePathname() || '/';

  // The first-run intro is full-screen: no navbar, sidebar or footer.
  if (pathname === '/intro' || pathname.startsWith('/intro/')) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-light-bg font-sans text-slate-900 transition-colors duration-200 dark:bg-dark-bg dark:text-white">
      <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Sidebar is always fixed — main/footer offset by lg:ml-60 */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="min-h-[calc(100vh-4rem)] p-4 pb-28 md:p-6 md:pb-28 lg:ml-60 lg:p-8 lg:pb-28">
        {/* key re-mounts on route change → triggers fade-up animation */}
        <div key={pathname} className="animate-fade-up">
          {children}
        </div>
      </main>

      <footer className="border-t border-light-border transition-colors duration-200 dark:border-dark-border lg:ml-60">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-light-muted dark:text-dark-muted sm:flex-row sm:text-left md:px-8">
          <div className="flex flex-col items-center gap-1 sm:flex-row sm:gap-2">
            <span className="font-semibold">TexCalc</span>
            <span className="hidden opacity-30 sm:inline">·</span>
            <span>{t('version')}</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>{t('author')}</span>
            <span className="hidden opacity-30 sm:inline">·</span>
            <button
              type="button"
              onClick={() => openFeedback({ t, onFail: showToast })}
              className="inline-flex items-center gap-1 font-semibold transition-colors hover:text-accent"
            >
              <Mail size={13} />
              {t('feedback')}
            </button>
            <span className="opacity-30">·</span>
            <a
              href="https://github.com/mdrifatdev"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition-colors hover:text-accent"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      {/* Global toast */}
      {toast ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[120] flex justify-center px-4">
          <button
            type="button"
            onClick={dismissToast}
            className="pointer-events-auto max-w-[92vw] rounded-2xl bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white shadow-2xl animate-fade-up dark:bg-white dark:text-slate-900"
            role="status"
          >
            {toast.message}
          </button>
        </div>
      ) : null}
    </div>
  );
}
