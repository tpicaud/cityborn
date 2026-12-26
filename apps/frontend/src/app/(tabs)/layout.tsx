'use client';

import { useCurrentUserPreload } from '@cityborn/client/auth';
import type { Navigation } from '@cityborn/client/platform';
import { useSoloPlayPreload } from '@cityborn/client/session';
import { TabLayout } from '@cityborn/design-system';
import type { ReactNode } from 'react';
import { AppTabBar } from '@/components/AppTabBar';
import { useNavigation } from '@/lib/navigation';

type TabsLayoutProps = {
  children: ReactNode;
};

export default function TabsLayout({ children }: TabsLayoutProps) {
  const navigation: Navigation = useNavigation();
  useCurrentUserPreload();
  useSoloPlayPreload({ navigation });

  return <TabLayout tabBar={<AppTabBar />}>{children}</TabLayout>;
}
