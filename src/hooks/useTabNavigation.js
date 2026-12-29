'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export function useTabNavigation(initialTab, tabIds) {
  const router = useRouter();
  const pathname = usePathname();
  const selectedTab = tabIds.includes(initialTab) ? initialTab : tabIds[0];
  const [activeTab, setActiveTab] = useState(selectedTab);
  const currentPath = pathname.replace(/\/+$/, '') || '/';
  const pathParts = currentPath.split('/').filter(Boolean);
  const basePath = tabIds.includes(pathParts[pathParts.length - 1])
    ? `/${pathParts.slice(0, -1).join('/')}`
    : currentPath;

  const selectTab = (tabId) => {
    if (!tabIds.includes(tabId)) return;
    setActiveTab(tabId);
    router.replace(`${basePath}/${encodeURIComponent(tabId)}`, { scroll: false });
  };

  return [activeTab, selectTab];
}
