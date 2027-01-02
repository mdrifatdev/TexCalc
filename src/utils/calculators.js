// Thin adapter over the authoritative calculator registry
// (src/core/calculators.js, ported 1:1 from Flutter v1.0.33).
// Keeps the legacy URL scheme `/{category}/{tab}` working alongside the
// Flutter-style `/calc/{id}` deep links.

import calculators, {
  categories,
  findCalculator,
  calculatorsForCategory,
  categoryById,
  searchCalculators,
  popularCalculators,
  relatedCalculators,
} from '../core/calculators';

export {
  calculators,
  categories,
  findCalculator,
  calculatorsForCategory,
  categoryById,
  searchCalculators,
  popularCalculators,
  relatedCalculators,
};

const PREFIX_BY_CATEGORY = {
  spinning: 'sp',
  weaving: 'wv',
  knitting: 'kn',
  dyeing: 'dy',
  garments: 'gm',
  ttqc: 'tt',
  converter: 'co',
  finishing: 'fi',
  printing: 'pr',
  'spinning-prep': 'spp',
  'weaving-prep': 'wvp',
  ie: 'ie',
};

/** Legacy URL tab slug for a calculator (e.g. sp-count → "count"). */
export function tabIdFor(def) {
  const prefix = PREFIX_BY_CATEGORY[def.category] || def.id.split('-')[0];
  return def.id.startsWith(`${prefix}-`) ? def.id.slice(prefix.length + 1) : def.id;
}

/** Flutter-style deep link for a calculator. */
export function calcHref(id) {
  return `/calc/${id}${id === 'cost-sheet' ? '' : ''}`;
}

// Legacy converter URLs from the old Next.js app:
//   /converter/length|weight|temperature → Unit Converter (co-unit)
//   /converter/count                     → Count Conversion (sp-count)
export const LEGACY_CONVERTER_TABS = {
  length: 'co-unit',
  weight: 'co-unit',
  temperature: 'co-unit',
  count: 'sp-count',
};

/** Flat list (legacy shape) used by sidebars, search summaries, etc. */
export const ALL_CALCULATORS = calculators.map((def) => ({
  id: def.id,
  category: def.category,
  bn: def.titleBn,
  en: def.titleEn,
  page: `/${def.category}`,
  tabId: tabIdFor(def),
  href: `/calc/${def.id}`,
  def,
}));

/** Static params for /[category] */
export function getCategoryStaticParams() {
  return categories.map((c) => ({ category: c.id }));
}

/** Static params for /[category]/[tab] (includes legacy converter URLs). */
export function getTabStaticParams(category) {
  const params = calculatorsForCategory(category).map((def) => ({ tab: tabIdFor(def) }));
  if (category === 'converter') {
    for (const tab of Object.keys(LEGACY_CONVERTER_TABS)) {
      if (!params.some((p) => p.tab === tab)) params.push({ tab });
    }
  }
  return params;
}

/** All {category, tab} pairs — used by the child route's generateStaticParams. */
export function getAllTabStaticParams() {
  const out = [];
  for (const cat of categories) {
    for (const p of getTabStaticParams(cat.id)) out.push({ category: cat.id, tab: p.tab });
  }
  return out;
}

/** Resolves a /[category]/[tab] URL to a calculator definition (or null). */
export function resolveCalculatorForRoute(category, tab) {
  const cat = categoryById(category);
  if (!cat) return null;
  if (category === 'converter' && LEGACY_CONVERTER_TABS[tab]) {
    return findCalculator(LEGACY_CONVERTER_TABS[tab]);
  }
  const list = calculatorsForCategory(category);
  return list.find((def) => tabIdFor(def) === tab) || list.find((def) => def.id === tab) || null;
}

/**
 * Builds the share/copy rows for a computed result list.
 * `results` entries come from the core formatters: { bn, en, value, valueBn?, unit }.
 */
export function resultLabel(r, isBn) {
  return isBn ? r.bn : r.en;
}

export function resultValue(r, isBn) {
  return isBn ? (r.valueBn ?? r.value) : r.value;
}
