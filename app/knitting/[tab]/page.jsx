import Knitting from '../../../src/features/Knitting';
import { getCalculatorTabParams } from '../../../src/utils/calculators';

export const dynamicParams = false;
export const generateStaticParams = () => getCalculatorTabParams('/knitting');
export const metadata = {
  title: 'Knitting Calculators',
  description:
    'Calculate knitted fabric GSM, stitch length, loop density, yarn consumption, knitting production, and fabric properties.',
};

export default async function KnittingTabPage({ params }) {
  const { tab } = await params;
  return <Knitting key={tab} initialTab={tab} />;
}
