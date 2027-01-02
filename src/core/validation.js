// Shared numeric input validation — ported 1:1 from Flutter v1.0.33
// lib/core/validation.dart.

export const InvalidReason = {
  notANumber: 'notANumber',
  negative: 'negative',
  zero: 'zero',
  notAnInteger: 'notAnInteger',
  aboveMax: 'aboveMax',
};

export const FieldKind = {
  positiveNumber: 'positiveNumber',
  positiveInteger: 'positiveInteger',
  nonNegativeInteger: 'nonNegativeInteger',
  nonNegativeNumber: 'nonNegativeNumber',
  percentage: 'percentage',
  signedNumber: 'signedNumber',
};

const INTEGER_KEYS = new Set([
  'lot', 'count', 'ne', 'ne1', 'ne2', 'warpNe', 'weftNe', 'feed', 'delivery',
  'ends', 'feeders', 'hooks', 'repeats', 'epi', 'epiA', 'epiB', 'ppi',
  'ppiA', 'ppiB', 'wpi', 'cpi', 'epd', 'ppc', 'gauge', 'hank', 'memory',
  'needles', 'workers', 'drums', 'feedSlivers', 'availOps', 'actualOps',
  'qty', 'pieces',
]);

const NON_NEGATIVE_INTEGER_KEYS = new Set([
  'defects', 'found', 'defective', 'good', 'minor', 'major', 'critical',
  'thin', 'thick', 'neps',
]);

// Lab colour coordinates (a*/b* are routinely negative).
const SIGNED_KEYS = new Set(['l1', 'a1', 'b1', 'l2', 'a2', 'b2']);

const NON_NEGATIVE_NUMBER_KEYS = new Set(['downtime']);

const UNCAPPED_PERCENT_KEYS = new Set(['rating']);

/**
 * Parses a numeric string the way Dart's double.tryParse does for the
 * shapes this app cares about (decimal / exponent). Returns null when
 * the text is empty or not a finite number.
 */
export function parseNum(text) {
  if (text === null || text === undefined) return null;
  const t = String(text).trim();
  if (t === '') return null;
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

export function fieldKindFor({ key, unit, labelEn }) {
  if (SIGNED_KEYS.has(key)) return FieldKind.signedNumber;
  if ((unit === '%' || (labelEn || '').includes('Efficiency')) && !UNCAPPED_PERCENT_KEYS.has(key)) {
    return FieldKind.percentage;
  }
  if (NON_NEGATIVE_INTEGER_KEYS.has(key)) return FieldKind.nonNegativeInteger;
  if (NON_NEGATIVE_NUMBER_KEYS.has(key)) return FieldKind.nonNegativeNumber;
  if (INTEGER_KEYS.has(key)) return FieldKind.positiveInteger;
  return FieldKind.positiveNumber;
}

export function validateField(text, kind) {
  const t = (text ?? '').trim();
  if (t === '') return null;
  const v = parseNum(t);
  if (v === null) return InvalidReason.notANumber;
  if (kind === FieldKind.signedNumber) return null;
  if (v < 0) return InvalidReason.negative;
  switch (kind) {
    case FieldKind.percentage:
      if (v > 100) return InvalidReason.aboveMax;
      return null;
    case FieldKind.positiveNumber:
      if (v === 0) return InvalidReason.zero;
      return null;
    case FieldKind.positiveInteger:
      if (v === 0) return InvalidReason.zero;
      if (v !== Math.trunc(v)) return InvalidReason.notAnInteger;
      return null;
    case FieldKind.nonNegativeInteger:
      if (v !== Math.trunc(v)) return InvalidReason.notAnInteger;
      return null;
    case FieldKind.nonNegativeNumber:
      return null;
    default:
      return null;
  }
}

/** Localised error message for a validation reason (t = translation fn). */
export function fieldErrorMessage(reason, kind, t) {
  if (kind === FieldKind.percentage && (reason === InvalidReason.negative || reason === InvalidReason.aboveMax)) {
    return t('errPercentRange');
  }
  switch (reason) {
    case InvalidReason.notANumber: return t('errNotANumber');
    case InvalidReason.negative: return t('errNegative');
    case InvalidReason.zero: return t('errZero');
    case InvalidReason.notAnInteger: return t('errNotInteger');
    case InvalidReason.aboveMax: return t('errPercentRange');
    default: return t('errNotANumber');
  }
}

export function validateNumber(text, { allowZero = true, integerOnly = false } = {}) {
  const t = (text ?? '').trim();
  if (t === '') return null;
  const v = parseNum(t);
  if (v === null) return InvalidReason.notANumber;
  if (v < 0) return InvalidReason.negative;
  if (!allowZero && v === 0) return InvalidReason.zero;
  if (integerOnly && v !== Math.trunc(v)) return InvalidReason.notAnInteger;
  return null;
}

export function isNegativeNumber(text) {
  const v = parseNum(text);
  return v !== null && v < 0;
}

/** Parses a non-negative integer; returns null for anything else. */
export function parseNonNegativeInt(text) {
  const t = (text ?? '').trim();
  if (!/^\d+$/.test(t)) return null;
  const v = Number(t);
  return Number.isSafeInteger(v) && v >= 0 ? v : null;
}
