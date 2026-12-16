import { IBMPlexSansArabic_400Regular, IBMPlexSansArabic_500Medium, IBMPlexSansArabic_600SemiBold, IBMPlexSansArabic_700Bold } from '@expo-google-fonts/ibm-plex-sans-arabic';
import { ReemKufi_400Regular, ReemKufi_500Medium, ReemKufi_700Bold } from '@expo-google-fonts/reem-kufi';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';

import { I18nProvider, useI18n } from '@/i18n';
import { PassportProvider } from '@/passport';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    ReemKufi_400Regular,
    ReemKufi_500Medium,
    ReemKufi_700Bold,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
  });

  if (!loaded && !error) return null;

  return (
    <I18nProvider>
      <PassportProvider>
        <WhenReady>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
            <Stack.Screen name="site/[id]" />
            <Stack.Screen name="map" />
            <Stack.Screen name="tour/[id]" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
          </Stack>
        </WhenReady>
      </PassportProvider>
    </I18nProvider>
  );
}

/** Keeps the splash screen up until the saved language and onboarding state are read. */
function WhenReady({ children }: { children: ReactNode }) {
  const { ready } = useI18n();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  return ready ? children : null;
}
