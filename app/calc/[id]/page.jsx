import { notFound } from 'next/navigation';
import CalculatorScreen from '../../../src/components/calc/CalculatorScreen';
import { calculators, findCalculator } from '../../../src/utils/calculators';
import { socialMetadata } from '../../../src/utils/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return calculators.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const def = findCalculator(id);
  if (!def) return { title: 'TexCalc' };
  const title = `${def.titleEn} — ${def.titleBn}`;
  return {
    title,
    description: def.formulaEn,
    ...socialMetadata({ title, description: def.formulaEn, path: `/calc/${def.id}/` }),
  };
}

export default async function CalculatorRoute({ params }) {
  const { id } = await params;
  const def = findCalculator(id);
  if (!def) notFound();
  return <CalculatorScreen key={def.id} calcId={def.id} />;
}
