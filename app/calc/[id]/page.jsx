import { notFound } from 'next/navigation';
import CalculatorScreen from '../../../src/components/calc/CalculatorScreen';
import { calculators, findCalculator } from '../../../src/utils/calculators';

export const dynamicParams = false;

export function generateStaticParams() {
  return calculators.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const def = findCalculator(id);
  if (!def) return { title: 'TexCalc' };
  return {
    title: `${def.titleEn} — ${def.titleBn}`,
    description: def.formulaEn,
  };
}

export default async function CalculatorRoute({ params }) {
  const { id } = await params;
  const def = findCalculator(id);
  if (!def) notFound();
  return <CalculatorScreen key={def.id} calcId={def.id} />;
}
