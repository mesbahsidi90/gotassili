import { IBMPlexSansArabic_400Regular, IBMPlexSansArabic_500Medium, IBMPlexSansArabic_600SemiBold, IBMPlexSansArabic_700Bold } from '@expo-google-fonts/ibm-plex-sans-arabic';
import { ReemKufi_400Regular, ReemKufi_500Medium, ReemKufi_700Bold } from '@expo-google-fonts/reem-kufi';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as WebBrowser from 'expo-web-browser';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';

import { ContentProvider } from '@/content';
import { I18nProvider, useI18n } from '@/i18n';
import { AccountProvider } from '@/account';
import { FavoritesProvider } from '@/favorites';
import { PassportProvider } from '@/passport';
import { trackAppStart } from '@/stats';
import { colors } from '@/theme';
import { lockPortrait } from '@/viewer/orientation';

SplashScreen.preventAutoHideAsync();
// web: the Google pop-up comes back to the app's address; this hands the answer to the page that opened it
WebBrowser.maybeCompleteAuthSession();
lockPortrait();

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
      <ContentProvider>
        <PassportProvider>
        <FavoritesProvider>
        <AccountProvider>
          <WhenReady>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
              <Stack.Screen name="site/[id]" />
              <Stack.Screen name="offers" />
              <Stack.Screen name="timeline" />
              <Stack.Screen name="news" />
              <Stack.Screen name="planner" />
              <Stack.Screen name="tour/[id]" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
              <Stack.Screen name="vr/[id]" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
              <Stack.Screen name="alive/[id]" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
              <Stack.Screen name="live/index" />
              <Stack.Screen name="live/[code]" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
              <Stack.Screen name="guide" />
              <Stack.Screen name="credits" />
              <Stack.Screen name="settings" />
              <Stack.Screen name="map" />
              <Stack.Screen name="essentials/[id]" />
              <Stack.Screen name="request" />
              <Stack.Screen name="requests" />
              <Stack.Screen name="story/[id]" options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
            </Stack>
          </WhenReady>
        </AccountProvider>
        </FavoritesProvider>
        </PassportProvider>
      </ContentProvider>
    </I18nProvider>
  );
}

/** Keeps the splash screen up until the saved language and onboarding state are read. */
function WhenReady({ children }: { children: ReactNode }) {
  const { ready, lang } = useI18n();
  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync();
    trackAppStart(lang);
    // once per app start, with the saved language
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  return ready ? children : null;
}
