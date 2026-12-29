import Spinning from '../../src/features/Spinning';

export const metadata = {
  title: 'Spinning Calculators',
  description:
    'Calculate yarn count conversions, twist, yarn strength, spinning production, draft, blend ratios, and waste.',
};

export default function SpinningPage() {
  return <Spinning initialTab="count" />;
}
