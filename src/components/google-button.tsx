import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Row, Txt } from '@/components/kit';
import { useAccount } from '@/account';
import { GOOGLE_CLIENT, googleReady } from '@/data/google';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors, fonts } from '@/theme';

// closes the Google pop-up on the web once it has answered
WebBrowser.maybeCompleteAuthSession();

/**
 * On the web, Google comes back to the app's own address: gotassili.com/app on the website (the
 * site's root is the landing page), the dev server's root in development.
 */
const webRedirect = Platform.OS === 'web' && typeof window !== 'undefined' ? `${window.location.origin}${process.env.EXPO_BASE_URL ?? ''}` : undefined;

/** "Continue with Google", in Google's own white style. `onDone` runs once signed in. */
export function GoogleButton({ onDone }: { onDone?: () => void }) {
  const { t, start } = useI18n();
  const { error } = useAccount();
  if (!googleReady) {
    return (
      <View style={{ gap: 6 }}>
        <Face disabled />
        <Txt variant="tiny" color={colors.muted} style={[{ textAlign: 'center' }, start]}>
          {t(S.signin.notReady)}
        </Txt>
      </View>
    );
  }
  return (
    <View style={{ gap: 6 }}>
      <Live onDone={onDone} />
      {error ? (
        <Txt variant="tiny" color={colors.ochre} style={{ textAlign: 'center' }}>
          {t(S.signin.failed)}
        </Txt>
      ) : null}
    </View>
  );
}

/** Only mounted when the client ids are set: the Google hook needs them. */
function Live({ onDone }: { onDone?: () => void }) {
  const { signIn, busy } = useAccount();
  const [request, response, prompt] = Google.useIdTokenAuthRequest({
    webClientId: GOOGLE_CLIENT.web,
    androidClientId: GOOGLE_CLIENT.android || undefined,
    iosClientId: GOOGLE_CLIENT.ios || undefined,
    selectAccount: true,
    ...(webRedirect ? { redirectUri: webRedirect } : {}),
  });

  useEffect(() => {
    if (response?.type !== 'success') return;
    const token = response.params.id_token;
    if (!token) return;
    signIn(token)
      .then(() => onDone?.())
      .catch(() => {});
  }, [response, signIn, onDone]);

  return <Face busy={busy} disabled={!request || busy} onPress={() => prompt().catch(() => {})} />;
}

function Face({ onPress, disabled, busy }: { onPress?: () => void; disabled?: boolean; busy?: boolean }) {
  const { t } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, busy }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: disabled && !busy ? 0.55 : pressed ? 0.85 : 1 })}>
      <Row style={{ height: 54, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 18 }}>
        {busy ? <ActivityIndicator color="#1F1F1F" /> : <GoogleG />}
        <Txt style={{ fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 24 }} color="#1F1F1F">
          {t(busy ? S.signin.busy : S.signin.google)}
        </Txt>
      </Row>
    </Pressable>
  );
}

/** Google's "G" mark. */
function GoogleG() {
  return (
    <Svg width={22} height={22} viewBox="0 0 48 48">
      <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </Svg>
  );
}
