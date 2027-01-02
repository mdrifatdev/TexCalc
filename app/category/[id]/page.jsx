import CategoryPage from '../../../src/components/calc/CategoryPage';
import { categoryById, categories } from '../../../src/utils/calculators';

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const cat = categoryById(id);
  if (!cat) return { title: 'TexCalc' };
  return {
    title: `${cat.titleEn} Calculators`,
    description: cat.descEn,
  };
}

// Flutter-style deep link (/category/:id) — the sidebar and home cards
// use the shorter /:id URL, which renders the same page.
export default async function CategoryDeepLinkRoute({ params }) {
  const { id } = await params;
  return <CategoryPage categoryId={id} />;
}
