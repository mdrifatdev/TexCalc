import CostSheet from '../../src/components/calc/CostSheet';
import { socialMetadata } from '../../src/utils/seo';

const title = 'FOB Cost Sheet';
const description =
  'Build a garment FOB cost sheet from fabric, trims, CM, washing, testing, overhead, profit and commission — per piece and per dozen.';

export const metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: '/cost-sheet/' }),
};

export default function CostSheetRoute() {
  return <CostSheet />;
}
