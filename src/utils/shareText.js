// Share / copy helpers. Builds the plain-text body for sharing a
// calculation, ported 1:1 from Flutter v1.0.33 lib/core/share_text.dart.
//
// Layout:
//   <Calculator name>
//
//   Inputs:
//   • <input label>: <value>
//   ...
//
//   Results:
//   • <result label>: <value>
//   ...
//
//   Formula: <formula>
//
//   — TexCalc

export function buildShareText({ title, inputs = [], results = [], formula = '', isBn = true }) {
  const lines = [];
  lines.push(title);
  lines.push('');
  lines.push(isBn ? 'ইনপুট:' : 'Inputs:');
  for (const [label, value] of inputs) {
    lines.push(`• ${label}: ${value}`);
  }
  lines.push('');
  lines.push(isBn ? 'ফলাফল:' : 'Results:');
  for (const [label, value] of results) {
    lines.push(`• ${label}: ${value}`);
  }
  lines.push('');
  lines.push(`${isBn ? 'সূত্র' : 'Formula'}: ${formula}`);
  lines.push('');
  lines.push('— TexCalc');
  return lines.join('\n');
}

/** Copy text to the clipboard, with a legacy fallback for old webviews. */
export async function copyText(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the execCommand path
  }
  try {
    if (typeof document === 'undefined') return false;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Share plain text: uses the Web Share API when available (Android /
 * Capacitor WebView), otherwise falls back to copying to the clipboard.
 * Returns 'shared' | 'copied' | 'cancelled' | 'failed'.
 */
export async function sharePlainText(title, text) {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
      // Not allowed / not supported here — fall back to clipboard.
    }
  }
  const ok = await copyText(text);
  return ok ? 'copied' : 'failed';
}

/** Formats result rows as "Label: value unit" lines (copy text). */
export function resultsToText(results, isBn) {
  return results
    .map((r) => {
      const label = isBn ? r.bn : r.en;
      const value = isBn ? (r.valueBn ?? r.value) : r.value;
      return `${label}: ${value}${r.unit ? ` ${r.unit}` : ''}`;
    })
    .join('\n');
}
