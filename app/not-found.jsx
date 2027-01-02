import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-6 py-20 text-center lg:ml-60">
      <p className="text-6xl font-bold text-accent">404</p>
      <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
        পেজটি পাওয়া যায়নি
      </h1>
      <p className="mt-1.5 text-sm font-medium text-light-muted dark:text-dark-muted">
        Page not found
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-12 items-center justify-center rounded-2xl bg-accent px-5 py-3 text-sm font-bold text-dark-bg transition-colors hover:bg-accent-hover"
      >
        হোমে ফিরুন / Back to Home
      </Link>
    </div>
  );
}
