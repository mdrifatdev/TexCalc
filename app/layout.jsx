import './globals.css';
import Providers from './providers';
import {
  SITE_URL,
  SITE_TITLE,
  SITE_DESCRIPTION,
  socialMetadata,
} from '../src/utils/seo';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | TexCalc',
  },
  description: SITE_DESCRIPTION,
  applicationName: 'TexCalc',
  manifest: '/manifest.webmanifest',
  ...socialMetadata({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: '/' }),
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: '/favicon.svg',
  },
  appleWebApp: {
    capable: true,
    title: 'TexCalc',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: {
    telephone: false,
  },
  keywords: [
    'textile calculator',
    'textile engineering',
    'yarn count converter',
    'fabric GSM calculator',
    'AQL calculator',
    'spinning calculator',
    'weaving calculator',
    'garments costing',
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export const viewport = {
  themeColor: '#0f1117',
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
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
