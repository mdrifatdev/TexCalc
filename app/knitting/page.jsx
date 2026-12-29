import Knitting from '../../src/features/Knitting';

export const metadata = {
  title: 'Knitting Calculators',
  description:
    'Calculate knitted fabric GSM, stitch length, loop density, yarn consumption, knitting production, and fabric properties.',
};

export default function KnittingPage() {
  return <Knitting initialTab="gsm" />;
}
