'use client';

/* global process */
import { useEffect } from 'react';

/**
 * Registers the generated service worker (out/sw.js) so every page,
 * calculator and glossary term keeps working without a network
 * connection after the first visit. Silent when service workers are
 * unavailable (older webviews, insecure contexts, Capacitor, dev mode).
 */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return undefined;
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return undefined;

    const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Offline caching is a progressive enhancement — ignore failures.
      });
    };

    if (document.readyState === 'complete') {
      register();
      return undefined;
    }
    window.addEventListener('load', register);
    return () => window.removeEventListener('load', register);
  }, []);

  return null;
}
