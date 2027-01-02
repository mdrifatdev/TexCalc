import KnowledgeBasePage from '../../src/components/kb/KnowledgeBasePage';
import { socialMetadata } from '../../src/utils/seo';

const title = 'Knowledge Base — Textile Terms';
const description =
  'Offline textile glossary with Bangla and English definitions for spinning, weaving, knitting, dyeing, finishing, garments and testing terms.';

export const metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path: '/knowledge/' }),
};

export default function KnowledgeRoute() {
  return <KnowledgeBasePage />;
}
