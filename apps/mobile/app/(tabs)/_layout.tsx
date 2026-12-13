import { usePackCatalogPrefetch } from '@cityborn/client/session';
import { Tabs } from 'expo-router';
import { AppTabBar } from '@/components/AppTabBar';

export default function TabLayout() {
  usePackCatalogPrefetch();

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={() => <AppTabBar />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="solo" />
      <Tabs.Screen name="multi" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
