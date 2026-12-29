import Converter from '../../../src/features/Converter';
import { getCalculatorTabParams } from '../../../src/utils/calculators';

export const dynamicParams = false;
export const generateStaticParams = () => getCalculatorTabParams('/converter');
export const metadata = {
  title: 'Textile Unit Converters',
  description:
    'Convert textile length, weight, yarn count, and temperature units with free bidirectional converters.',
};

export default async function ConverterTabPage({ params }) {
  const { tab } = await params;
  return <Converter key={tab} initialTab={tab} />;
}
