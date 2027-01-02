import CalculatorScreen from '../../src/components/calc/CalculatorScreen';

export const metadata = {
  title: 'SMV Operation Breakdown',
  description:
    'Break a garment operation down into SMV, find the bottleneck operation, and build the total garment SMV from observed time, performance rating and allowance.',
};

export default function SmvOpsRoute() {
  return <CalculatorScreen calcId="gm-smv-ops" />;
}
