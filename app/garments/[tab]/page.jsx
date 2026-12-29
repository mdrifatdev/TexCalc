import Garments from '../../../src/features/Garments';
import { getCalculatorTabParams } from '../../../src/utils/calculators';

export const dynamicParams = false;
export const generateStaticParams = () => getCalculatorTabParams('/garments');
export const metadata = {
  title: 'Garment Production Calculators',
  description:
    'Calculate garment line efficiency, fabric consumption, production targets, labor costs, marker efficiency, and WIP.',
};

export default async function GarmentsTabPage({ params }) {
  const { tab } = await params;
  return <Garments key={tab} initialTab={tab} />;
}
