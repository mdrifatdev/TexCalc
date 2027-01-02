import { notFound } from 'next/navigation';
import CalculatorScreen from '../../../src/components/calc/CalculatorScreen';
import {
  getAllTabStaticParams,
  resolveCalculatorForRoute,
} from '../../../src/utils/calculators';
import { socialMetadata } from '../../../src/utils/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTabStaticParams();
}

export async function generateMetadata({ params }) {
  const { category, tab } = await params;
  const def = resolveCalculatorForRoute(category, tab);
  if (!def) return { title: 'TexCalc' };
  const title = `${def.titleEn} — ${def.titleBn}`;
  return {
    title,
    description: def.formulaEn,
    // Legacy /:category/:tab URL: canonical points to the /calc/:id/ page.
    ...socialMetadata({ title, description: def.formulaEn, path: `/calc/${def.id}/` }),
  };
}

// Legacy converter URLs (/converter/weight, /converter/temperature, …)
// open the unit converter on the matching tab.
const UNIT_TYPE_BY_TAB = {
  length: 'length',
  weight: 'weight',
  temperature: 'temperature',
};

export default async function CategoryTabRoute({ params }) {
  const { category, tab } = await params;
  const def = resolveCalculatorForRoute(category, tab);
  if (!def) notFound();
  const initialUnitType =
    category === 'converter' && def.id === 'co-unit'
      ? (UNIT_TYPE_BY_TAB[tab] ?? 'length')
      : 'length';
  return (
    <CalculatorScreen
      key={`${def.id}:${tab}`}
      calcId={def.id}
      initialUnitType={initialUnitType}
    />
  );
}
