import TTQC from '../../src/features/TTQC';

export const metadata = {
  title: 'Textile Quality Control Calculators',
  description:
    'Calculate AQL sample sizes, defect rates, audit scores, fabric inspection points, and textile quality metrics.',
};

export default function TTQCPage() {
  return <TTQC initialTab="aql" />;
}
