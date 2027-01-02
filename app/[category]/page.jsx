import CategoryPage from '../../src/components/calc/CategoryPage';
import { categoryById } from '../../src/utils/calculators';
import { getCategoryStaticParams } from '../../src/utils/calculators';

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategoryStaticParams();
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const cat = categoryById(category);
  if (!cat) return { title: 'TexCalc' };
  return {
    title: `${cat.titleEn} Calculators`,
    description: cat.descEn,
  };
}

export default async function CategoryRoute({ params }) {
  const { category } = await params;
  return <CategoryPage categoryId={category} />;
}
