'use client';

import { createContext, useContext, useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { setResultDecimals } from '../core/format';
import { KEYS } from '../utils/storage';

const AppContext = createContext(null);

const MAX_HISTORY = 10;
const MAX_RECENT = 8;
const TOAST_MS = 2400;

function loadHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEYS.history) || '[]');
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (const item of raw) {
      try {
        if (!item || typeof item !== 'object') continue;
        const calcId = typeof item.calcId === 'string' ? item.calcId : '';
        if (!calcId) continue;
        const title = typeof item.title === 'string'
          ? item.title
          : (typeof item.calcName === 'string' ? item.calcName : calcId);
        let summary = typeof item.summary === 'string' ? item.summary : '';
        if (!summary && (item.resultValue || item.resultLabel)) {
          // Legacy (pre-v1.0.17) entry shape — keep it usable.
          summary = `${item.resultLabel || ''}: ${item.resultValue || ''} ${item.resultUnit || ''}`.trim();
        }
        let at = typeof item.at === 'string' ? item.at : '';
        if (!at || Number.isNaN(Date.parse(at))) {
          const parsed = item.time ? new Date(item.time) : null;
          at = parsed && !Number.isNaN(parsed.getTime())
            ? parsed.toISOString()
            : new Date().toISOString();
        }
        const inputs = {};
        if (item.inputs && typeof item.inputs === 'object' && !Array.isArray(item.inputs)) {
          for (const [k, v] of Object.entries(item.inputs)) {
            if (v !== null && v !== undefined) inputs[k] = String(v);
          }
        }
        out.push({ calcId, title, summary, at, inputs });
      } catch {
        // One corrupt entry must not wipe the whole history.
      }
    }
    return out.slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
}

function loadFavorites() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEYS.favorites) || '[]');
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function loadRecentSearches() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEYS.recentSearches) || '[]');
    return Array.isArray(raw)
      ? raw.filter((x) => typeof x === 'string').slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
}

function loadDecimals() {
  try {
    const v = parseInt(localStorage.getItem(KEYS.decimals) || '', 10);
    return v >= 2 && v <= 4 ? v : 2;
  } catch {
    return 2;
  }
}

export function AppProvider({ children }) {
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [decimals, setDecimalsState] = useState(2);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // Restore browser-only state after hydration so server and client markup match.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setHistory(loadHistory());
    setFavorites(loadFavorites());
    setRecentSearches(loadRecentSearches());
    const d = loadDecimals();
    setResultDecimals(d);
    setDecimalsState(d);
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // ── Toast ────────────────────────────────────────────────────────────────
  const showToast = useCallback((message) => {
    if (!message) return;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  // ── History (last 10) ─────────────────────────────────────────────────────
  const persistHistory = (next) => {
    try {
      localStorage.setItem(KEYS.history, JSON.stringify(next));
    } catch {
      // ignore quota / private-mode failures
    }
  };

  // entry = { calcId, title, summary, inputs, at? }
  const addHistory = useCallback((entry) => {
    if (!entry || !entry.calcId) return;
    const normalized = {
      calcId: entry.calcId,
      title: entry.title || entry.calcId,
      summary: entry.summary || '',
      at: entry.at || new Date().toISOString(),
      inputs: { ...(entry.inputs || {}) },
    };
    setHistory((prev) => {
      const next = [normalized, ...prev].slice(0, MAX_HISTORY);
      persistHistory(next);
      return next;
    });
  }, []);

  const removeHistoryAt = useCallback((index) => {
    setHistory((prev) => {
      if (index < 0 || index >= prev.length) return prev;
      const next = prev.filter((_, i) => i !== index);
      persistHistory(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    try {
      localStorage.removeItem(KEYS.history);
    } catch {
      // ignore
    }
    setHistory([]);
  }, []);

  // ── Favourites ────────────────────────────────────────────────────────────
  const toggleFavorite = useCallback((id) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      try {
        localStorage.setItem(KEYS.favorites, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const isFavorite = useCallback((id) => favorites.includes(id), [favorites]);

  // ── Recent searches (local only, max 8) ───────────────────────────────────
  const addRecentSearch = useCallback((query) => {
    const q = String(query ?? '').trim();
    if (q.length < 2) return;
    setRecentSearches((prev) => {
      const next = [q, ...prev.filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(KEYS.recentSearches, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    try {
      localStorage.removeItem(KEYS.recentSearches);
    } catch {
      // ignore
    }
    setRecentSearches([]);
  }, []);

  // ── Decimal places (2 / 3 / 4) ────────────────────────────────────────────
  const setDecimals = useCallback((d) => {
    const next = Math.min(4, Math.max(2, Math.trunc(Number(d)) || 2));
    setResultDecimals(next);
    setDecimalsState(next);
    try {
      localStorage.setItem(KEYS.decimals, String(next));
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo(() => ({
    history, addHistory, removeHistoryAt, clearHistory,
    favorites, toggleFavorite, isFavorite,
    recentSearches, addRecentSearch, clearRecentSearches,
    decimals, setDecimals,
    toast, showToast, dismissToast,
  }), [
    history, addHistory, removeHistoryAt, clearHistory,
    favorites, toggleFavorite, isFavorite,
    recentSearches, addRecentSearch, clearRecentSearches,
    decimals, setDecimals,
    toast, showToast, dismissToast,
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
