// Browser storage keys + helpers shared across the app.
// Key names mirror Flutter v1.0.33 lib/core/providers.dart.

export const KEYS = {
  theme: 'texcalc-theme',
  lang: 'texcalc-lang',
  history: 'texcalc-history',
  favorites: 'texcalc-favorites',
  decimals: 'texcalc-decimals',
  recentSearches: 'texcalc-recent-searches',
  introSeen: 'texcalc-intro-seen',
  offlineSeen: 'texcalc-offline-seen',
  restore: 'texcalc-restore',
};

/** Stable dedupe key for an inputs map (sorted key=value joined by &). */
export function inputsKey(inputs) {
  return Object.keys(inputs || {})
    .sort()
    .map((k) => `${k}=${inputs[k] ?? ''}`)
    .join('&');
}

/** History tap → calculator: stashes inputs for the next calculator mount. */
export function setRestoreInputs(calcId, inputs) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(KEYS.restore, JSON.stringify({ calcId, inputs: inputs || {} }));
  } catch {
    // sessionStorage can be unavailable (private mode) — ignore
  }
}

/**
 * Reads and clears the pending restored inputs. Returns null when there
 * is nothing pending or it belongs to a different calculator.
 */
export function takeRestoreInputs(calcId) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(KEYS.restore);
    if (!raw) return null;
    sessionStorage.removeItem(KEYS.restore);
    const data = JSON.parse(raw);
    if (!data || data.calcId !== calcId) return null;
    const src = data.inputs && typeof data.inputs === 'object' ? data.inputs : {};
    const out = {};
    for (const [k, v] of Object.entries(src)) {
      if (v !== null && v !== undefined) out[k] = String(v);
    }
    return out;
  } catch {
    return null;
  }
}

export function isIntroSeen() {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(KEYS.introSeen) === 'true';
  } catch {
    return true;
  }
}

export function markIntroSeen() {
  try {
    localStorage.setItem(KEYS.introSeen, 'true');
  } catch {
    // ignore
  }
}
