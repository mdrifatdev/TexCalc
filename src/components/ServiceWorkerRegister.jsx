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
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          // Browsers throttle automatic update checks (up to 24h), which
          // would keep returning visitors on an old cached build. Ask for
          // an explicit update on every load so a new deploy is picked up.
          reg.update().catch(() => {});
        })
        .catch(() => {
          // Offline caching is a progressive enhancement — ignore failures.
        });
    };

    // A new service worker calls skipWaiting() + clients.claim(); once it
    // takes over, reload so the open tab switches to the new build too.
    // Skip the reload on the very first install (no previous controller).
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;
    const onControllerChange = () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    if (document.readyState === 'complete') {
      register();
      return () => navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    }
    window.addEventListener('load', register);
    return () => {
      window.removeEventListener('load', register);
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  return null;
}
