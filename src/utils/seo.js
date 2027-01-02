// Shared site metadata helpers so every route emits its own canonical URL
// and social card instead of inheriting the home page's values.

export const SITE_URL = 'https://tex-calc.vercel.app';
export const SITE_TITLE = 'TexCalc — Textile Engineering Calculators';
export const SITE_DESCRIPTION =
  'Free textile engineering calculators for spinning, weaving, knitting, dyeing, garments, and textile quality control.';
export const OG_IMAGE = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
  alt: 'TexCalc — 71 Textile Engineering Calculators',
};

/**
 * Per-route canonical + Open Graph/Twitter fields. `path` should be the
 * canonical URL path with a trailing slash (e.g. "/calc/wv-gsm/").
 */
export function socialMetadata({ title, description, path = '/' }) {
  return {
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'bn_BD',
      url: path,
      siteName: 'TexCalc',
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-image.png'],
    },
  };
}
