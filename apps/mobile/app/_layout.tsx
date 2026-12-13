import '@tamagui/native/setup-safe-area';
import { DefaultTheme, Stack, type Theme, ThemeProvider } from 'expo-router';
import 'react-native-reanimated';
import 'react-native-get-random-values';
import { installFrenchZodErrorMap } from '@cityborn/api';
import { ApiProvider, ErrorReporterProvider } from '@cityborn/client';
import { WsProvider } from '@cityborn/client/ws';
import {
  AssetImageProvider,
  RemoteImageProvider,
  ScreenBackground,
  tamaguiConfig,
} from '@cityborn/design-system';
import { useFonts } from 'expo-font';
import * as NavigationBar from 'expo-navigation-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TamaguiProvider } from 'tamagui';
import { AssetImage } from '@/components/AssetImage';
import { ErrorDialog } from '@/components/ErrorDialog';
import ForceUpdateDialog from '@/components/ForceUpdateDialog';
import { KeyboardAvoidanceProvider } from '@/components/KeyboardAvoidanceProvider';
import { RemoteImage } from '@/components/RemoteImage';
import { AuthBootstrap } from '@/features/auth/AuthBootstrap';
import BackendUnreachableDialog from '@/features/health/BackendUnreachableDialog';
import { authApi } from '@/lib/api/auth';
import { contractClient } from '@/lib/api/contractClient';
import { appFocus } from '@/lib/appFocus';
import { createSocketConnection } from '@/lib/socket';

export const unstable_settings: { anchor: string } = { anchor: '(tabs)' };

const transparentNavigationTheme: Theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: 'transparent' },
};

installFrenchZodErrorMap();
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontsError]: [boolean, Error | null] = useFonts({
    Fredoka: require('@cityborn/design-system/assets/fonts/Fredoka_400Regular.ttf'),
    Fredoka_400Regular: require('@cityborn/design-system/assets/fonts/Fredoka_400Regular.ttf'),
    Fredoka_500Medium: require('@cityborn/design-system/assets/fonts/Fredoka_500Medium.ttf'),
    Fredoka_600SemiBold: require('@cityborn/design-system/assets/fonts/Fredoka_600SemiBold.ttf'),
    Fredoka_700Bold: require('@cityborn/design-system/assets/fonts/Fredoka_700Bold.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontsError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontsError]);

  if (!fontsLoaded && !fontsError) return null;

  return (
    <SafeAreaProvider>
      <KeyboardAvoidanceProvider>
        <AssetImageProvider image={AssetImage}>
          <RemoteImageProvider image={RemoteImage}>
            <TamaguiProvider config={tamaguiConfig} defaultTheme="dark">
              <ErrorReporterProvider ErrorDialogComponent={ErrorDialog}>
                <ApiProvider
                  contractClient={contractClient}
                  authApi={authApi}
                  appFocus={appFocus}
                >
                  <WsProvider createSocket={createSocketConnection}>
                    <RootLayoutContent />
                  </WsProvider>
                </ApiProvider>
              </ErrorReporterProvider>
            </TamaguiProvider>
          </RemoteImageProvider>
        </AssetImageProvider>
      </KeyboardAvoidanceProvider>
    </SafeAreaProvider>
  );
}

function RootLayoutContent() {
  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setStyle('light');
    }
  }, []);

  return (
    <>
      <ForceUpdateDialog />
      <BackendUnreachableDialog />
      <ScreenBackground>
        <AuthBootstrap>
          <StatusBar hidden={true} />
          <ThemeProvider value={transparentNavigationTheme}>
            <Stack screenOptions={{ animation: 'none', headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="verify-email" />
              <Stack.Screen
                name="session/[mode]/[sessionID]"
                dangerouslySingular={() => 'session'}
              />
            </Stack>
          </ThemeProvider>
        </AuthBootstrap>
      </ScreenBackground>
    </>
  );
}
