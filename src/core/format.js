// Result formatting helpers — ported 1:1 from Flutter v1.0.33
// lib/core/calculators.dart (setResultDecimals / formatDecimal / r / rt / rtb).

let _resultDecimals = 2;

/** The user's decimal-places setting (2 / 3 / 4, default 2). */
export function setResultDecimals(d) {
  _resultDecimals = Math.min(4, Math.max(2, Math.trunc(d) || 2));
}

export function getResultDecimals() {
  return _resultDecimals;
}

/**
 * Formats a number with the user's decimal setting, trimming trailing
 * zeros: 19.680 -> 19.68, 19.683 stays 19.683, 146.475 -> 146.48.
 * Non-finite values render as an em dash.
 */
export function formatDecimal(v, d = null) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—';
  const places = d ?? _resultDecimals;
  const s = v.toFixed(places);
  return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
}

/** Numeric result. Explicit `d` (integer counts pass 0) wins over the setting. */
export function r(bn, en, v, unit = '', d = null) {
  return { bn, en, value: formatDecimal(v, d), unit, isText: false };
}

/** Text result, language-neutral. */
export function rt(bn, en, v) {
  return { bn, en, value: v, valueBn: null, unit: '', isText: true };
}

/** Text result with a separate Bangla value (verdicts, grades). */
export function rtb(bn, en, valueBn, valueEn) {
  return { bn, en, value: valueEn, valueBn, unit: '', isText: true };
}

/** Bangla renderings of the grade strings TtqcFormulas returns. */
export function gradeBn(en) {
  switch (en) {
    case 'A (Pass)': return 'A (পাস)';
    case 'B (Accept)': return 'B (গ্রহণযোগ্য)';
    case 'C (Reject)': return 'C (বাতিল)';
    default: return en;
  }
}

export function fabricGradeBn(en) {
  switch (en) {
    case 'Light': return 'হালকা';
    case 'Medium': return 'মাঝারি';
    case 'Heavy': return 'ভারী';
    default: return en;
  }
}

/** Splits a registry formula string ('A  •  B  •  C') into one line per formula. */
export function splitFormulaLines(formula) {
  return String(formula || '')
    .split('•')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** Display value for a result in the given language. */
export function resultDisplayValue(res, isBn) {
  return isBn ? (res.valueBn ?? res.value) : res.value;
}

export function resultLabel(res, isBn) {
  return isBn ? res.bn : res.en;
}

/** Trim a number to its shortest decimal text (for default input values). */
export function trimNum(v) {
  const s = Number(v).toFixed(4);
  return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
}
