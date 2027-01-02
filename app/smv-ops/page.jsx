import CalculatorScreen from '../../src/components/calc/CalculatorScreen';
import { socialMetadata } from '../../src/utils/seo';

const title = 'SMV Operation Breakdown';
const description =
  'Break a garment operation down into SMV, find the bottleneck operation, and build the total garment SMV from observed time, performance rating and allowance.';

export const metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: '/smv-ops/' }),
};

export default function SmvOpsRoute() {
  return <CalculatorScreen calcId="gm-smv-ops" />;
}
