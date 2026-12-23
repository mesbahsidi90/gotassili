import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, Row, Txt } from '@/components/kit';
import { useSite } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { useAwake } from '@/keep-awake';
import { colors } from '@/theme';
import { isAlive, type AliveMessage } from '@/viewer/alive-page';
import { AliveView } from '@/viewer/alive-view';

/** A site's rock engraving waking up, told by a narrator. */
export default function Alive() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const site = useSite(id);
  const insets = useSafeAreaInsets();
  const { t, lang } = useI18n();
  const [state, setState] = useState<'loading' | AliveMessage>('loading');
  const onMessage = useCallback((m: AliveMessage) => setState(m), []);
  useAwake();

  if (!site || !isAlive(id)) return <Redirect href="/" />;
  const close = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/site/[id]', params: { id } }));

  return (
    <View style={{ flex: 1, backgroundColor: '#1B100C', paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <StatusBar style="light" />
      <Row style={{ alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(S.alive.close)}
          onPress={close}
          style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, opacity: pressed ? 0.75 : 1 })}>
          <Icon name="close" size={18} color={colors.text} />
        </Pressable>
        <Txt variant="heading">{t(site.name)}</Txt>
      </Row>
      <View style={{ flex: 1 }}>
        {state === 'error' ? null : <AliveView lang={lang} onMessage={onMessage} />}
        {state === 'ready' ? null : (
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#1B100C' }}>
            {state === 'error' ? <Txt variant="body" style={{ textAlign: 'center' }}>{t(S.alive.failed)}</Txt> : <ActivityIndicator color={colors.text} />}
          </View>
        )}
      </View>
    </View>
  );
}
