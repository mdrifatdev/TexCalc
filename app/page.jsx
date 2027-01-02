import Home from '../src/features/Home';
import { socialMetadata } from '../src/utils/seo';

const title = 'TexCalc — 71 Free Textile Engineering Calculators';
const description =
  '71 free textile calculators for spinning, weaving, knitting, dyeing, finishing, printing, garments, quality control and unit conversion — plus a 249-term offline textile glossary.';

export const metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: '/' }),
};

export default function HomePage() {
  return <Home />;
}
