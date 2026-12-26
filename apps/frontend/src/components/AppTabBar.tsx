'use client';

import { TabBar, TabBarItem, type TabIcon } from '@cityborn/design-system';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type AppTab = {
  path: '/' | '/solo' | '/multi' | '/profile';
  icon: TabIcon;
  label: string;
};

const appTabs: readonly AppTab[] = [
  { path: '/', icon: 'home', label: 'Accueil' },
  { path: '/solo', icon: 'solo', label: 'Solo' },
  { path: '/multi', icon: 'multi', label: 'Multi' },
  { path: '/profile', icon: 'profile', label: 'Profil' },
];

export function AppTabBar() {
  const pathname: string = usePathname();

  return (
    <TabBar>
      {appTabs.map(({ path, icon, label }: AppTab) => (
        <TabBarItem
          key={path}
          icon={icon}
          label={label}
          active={path === pathname}
          link={<Link href={path} prefetch={false} />}
        />
      ))}
    </TabBar>
  );
}
