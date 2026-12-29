import Spinning from '../../../src/features/Spinning';
import { getCalculatorTabParams } from '../../../src/utils/calculators';

export const dynamicParams = false;
export const generateStaticParams = () => getCalculatorTabParams('/spinning');
export const metadata = {
  title: 'Spinning Calculators',
  description:
    'Calculate yarn count conversions, twist, yarn strength, spinning production, draft, blend ratios, and waste.',
};

export default async function SpinningTabPage({ params }) {
  const { tab } = await params;
  return <Spinning key={tab} initialTab={tab} />;
}
