import CostSheet from '../../src/components/calc/CostSheet';

export const metadata = {
  title: 'FOB Cost Sheet',
  description:
    'Build a garment FOB cost sheet from fabric, trims, CM, washing, testing, overhead, profit and commission — per piece and per dozen.',
};

export default function CostSheetRoute() {
  return <CostSheet />;
}
