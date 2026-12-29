'use client';

import { Analytics } from '@vercel/analytics/react';
import { AppProvider } from '../src/context/AppContext';
import { LangProvider } from '../src/context/LangContext';
import { ThemeProvider } from '../src/context/ThemeContext';
import Layout from '../src/components/layout/Layout';

export default function Providers({ children }) {
  return (
    <ThemeProvider>
      <LangProvider>
        <AppProvider>
          <Layout>{children}</Layout>
          <Analytics />
        </AppProvider>
      </LangProvider>
    </ThemeProvider>
  );
}
