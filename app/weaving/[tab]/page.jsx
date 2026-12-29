import Weaving from '../../../src/features/Weaving';
import { getCalculatorTabParams } from '../../../src/utils/calculators';

export const dynamicParams = false;
export const generateStaticParams = () => getCalculatorTabParams('/weaving');
export const metadata = {
  title: 'Weaving Calculators',
  description:
    'Calculate woven fabric GSM, cover factor, warp and weft dimensions, yarn weight, loom efficiency, and production.',
};

export default async function WeavingTabPage({ params }) {
  const { tab } = await params;
  return <Weaving key={tab} initialTab={tab} />;
}
