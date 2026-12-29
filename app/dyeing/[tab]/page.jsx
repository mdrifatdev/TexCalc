import Dyeing from '../../../src/features/Dyeing';
import { getCalculatorTabParams } from '../../../src/utils/calculators';

export const dynamicParams = false;
export const generateStaticParams = () => getCalculatorTabParams('/dyeing');
export const metadata = {
  title: 'Dyeing Calculators',
  description:
    'Calculate dyeing liquor ratios, water volume, chemical dosage, salt concentration, and batch recipe quantities.',
};

export default async function DyeingTabPage({ params }) {
  const { tab } = await params;
  return <Dyeing key={tab} initialTab={tab} />;
}
