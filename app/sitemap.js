import calculators, { categories } from '../src/core/calculators.js';
import { SITE_URL } from '../src/utils/seo.js';

export const dynamic = 'force-static';

export { SITE_URL };

/**
 * Canonical public URLs for the static export. Legacy duplicate routes
 * (e.g. /category/[id] and /[category]/[tab]) are intentionally omitted so
 * search engines index one URL per calculator and category.
 */
export default function sitemap() {
  const entries = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/intro/', changeFrequency: 'monthly', priority: 0.5 },
    { path: '/knowledge/', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/cost-sheet/', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/smv-ops/', changeFrequency: 'monthly', priority: 0.8 },
  ];

  for (const cat of categories) {
    entries.push({ path: `/${cat.id}/`, changeFrequency: 'weekly', priority: 0.8 });
  }

  for (const calc of calculators) {
    entries.push({ path: `/calc/${calc.id}/`, changeFrequency: 'monthly', priority: 0.9 });
  }

  return entries.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));
}
