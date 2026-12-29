import Weaving from '../../src/features/Weaving';

export const metadata = {
  title: 'Weaving Calculators',
  description:
    'Calculate woven fabric GSM, cover factor, warp and weft dimensions, yarn weight, loom efficiency, and production.',
};

export default function WeavingPage() {
  return <Weaving initialTab="gsm" />;
}
