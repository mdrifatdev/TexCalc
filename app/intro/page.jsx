import IntroPage from '../../src/components/intro/IntroPage';
import { socialMetadata } from '../../src/utils/seo';

const title = 'Welcome to TexCalc';
const description = 'TexCalc — 71 textile calculators and a 249-term textile glossary, fully offline.';

export const metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: '/intro/' }),
};

export default function IntroRoute() {
  return <IntroPage />;
}
