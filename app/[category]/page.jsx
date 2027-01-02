import CategoryPage from '../../src/components/calc/CategoryPage';
import { categoryById } from '../../src/utils/calculators';
import { getCategoryStaticParams } from '../../src/utils/calculators';
import { socialMetadata } from '../../src/utils/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategoryStaticParams();
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const cat = categoryById(category);
  if (!cat) return { title: 'TexCalc' };
  const title = `${cat.titleEn} Calculators`;
  return {
    title,
    description: cat.descEn,
    ...socialMetadata({ title, description: cat.descEn, path: `/${cat.id}/` }),
  };
}

export default async function CategoryRoute({ params }) {
  const { category } = await params;
  return <CategoryPage categoryId={category} />;
}
