import Garments from '../../src/features/Garments';

export const metadata = {
  title: 'Garment Production Calculators',
  description:
    'Calculate garment line efficiency, fabric consumption, production targets, labor costs, marker efficiency, and WIP.',
};

export default function GarmentsPage() {
  return <Garments initialTab="efficiency" />;
}
