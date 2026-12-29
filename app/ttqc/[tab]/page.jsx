import TTQC from '../../../src/features/TTQC';
import { getCalculatorTabParams } from '../../../src/utils/calculators';

export const dynamicParams = false;
export const generateStaticParams = () => getCalculatorTabParams('/ttqc');
export const metadata = {
  title: 'Textile Quality Control Calculators',
  description:
    'Calculate AQL sample sizes, defect rates, audit scores, fabric inspection points, and textile quality metrics.',
};

export default async function TTQCTabPage({ params }) {
  const { tab } = await params;
  return <TTQC key={tab} initialTab={tab} />;
}
