import './globals.css';
import Providers from './providers';

export const metadata = {
  title: {
    default: 'TexCalc — Textile Engineering Calculators',
    template: '%s | TexCalc',
  },
  description:
    'Free textile engineering calculators for spinning, weaving, knitting, dyeing, garments, and textile quality control.',
  applicationName: 'TexCalc',
  icons: {
    icon: '/favicon.svg',
  },
  keywords: [
    'textile calculator',
    'textile engineering',
    'yarn count converter',
    'fabric GSM calculator',
    'AQL calculator',
  ],
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    siteName: 'TexCalc',
    title: 'TexCalc — Textile Engineering Calculators',
    description:
      'Free textile engineering calculators for spinning, weaving, knitting, dyeing, garments, and textile quality control.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
