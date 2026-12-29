import Converter from '../../src/features/Converter';

export const metadata = {
  title: 'Textile Unit Converters',
  description:
    'Convert textile length, weight, yarn count, and temperature units with free bidirectional converters.',
};

export default function ConverterPage() {
  return <Converter initialTab="length" />;
}
