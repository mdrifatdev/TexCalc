import Dyeing from '../../src/features/Dyeing';

export const metadata = {
  title: 'Dyeing Calculators',
  description:
    'Calculate dyeing liquor ratios, water volume, chemical dosage, salt concentration, and batch recipe quantities.',
};

export default function DyeingPage() {
  return <Dyeing initialTab="liquor" />;
}
