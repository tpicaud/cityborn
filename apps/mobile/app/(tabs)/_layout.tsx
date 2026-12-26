import { useCurrentUserPreload } from '@cityborn/client/auth';
import type { Navigation } from '@cityborn/client/platform';
import { useSoloPlayPreload } from '@cityborn/client/session';
import { Tabs } from 'expo-router';
import { AppTabBar } from '@/components/AppTabBar';
import { useNavigation } from '@/lib/navigation';

export default function TabLayout() {
  const navigation: Navigation = useNavigation();
  useCurrentUserPreload();
  useSoloPlayPreload({ navigation });

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={() => <AppTabBar />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="solo" />
      <Tabs.Screen name="multi" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
