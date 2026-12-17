import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Button, card, Icon, PageHeader, Row, Txt, type IconName } from '@/components/kit';
import { VrScreen } from '@/components/vr-screen';
import { useSites } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { cleanCode, heartbeat, newViewerId, STALE_MS, watchSession, type LiveState, type WatchStatus } from '@/live/session';
import { track } from '@/stats';
import { colors } from '@/theme';

/**
 * A visitor in a guide's live tour: the view follows the site and point the guide picks.
 * Headset or phone in the hand; the visitor still looks around freely.
 */
export default function LiveTour() {
  const { t } = useI18n();
  const code = cleanCode(useLocalSearchParams<{ code: string }>().code ?? '');
  const sites = useSites();
  // undefined: not heard yet; null: no session under this code
  const [state, setState] = useState<LiveState | null | undefined>(undefined);
  const [status, setStatus] = useState<WatchStatus>('connecting');
  const [mode, setMode] = useState<'glasses' | 'phone' | null>(null);
  const seen = useRef(false);
  const [ended, setEnded] = useState(false);

  useEffect(() => track('live'), []);

  useEffect(
    () =>
      watchSession(
        code,
        (s) => {
          const over = !s || Date.now() - s.at > STALE_MS;
          if (over && seen.current) setEnded(true);
          if (!over) seen.current = true;
          setState(over ? null : s);
        },
        setStatus,
      ),
    [code],
  );

  // "still here" for the guide's count, while watching
  const inTour = !!state && !!mode;
  useEffect(() => {
    if (!inTour) return;
    const id = newViewerId();
    const beat = () => heartbeat(code, id).catch(() => {});
    beat();
    const timer = setInterval(beat, 25_000);
    return () => clearInterval(timer);
  }, [inTour, code]);

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const site = state ? sites.find((s) => s.id === state.site) : undefined;

  if (state && site && mode) {
    const badge = (
      <View style={{ backgroundColor: 'rgba(17,12,10,.72)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
        <Txt variant="tiny" color={status === 'live' ? colors.text : colors.ochre} style={{ fontSize: 12 }}>
          {status === 'live' ? `${t(S.live.with)} · ${t(site.name)}` : t(S.live.offline)}
        </Txt>
      </View>
    );
    return <VrScreen site={site} stereo={mode === 'glasses'} guide={state.spot} onClose={() => setMode(null)} status={badge} />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <View style={{ padding: 22, paddingTop: 4, gap: 16 }}>
        <PageHeader eyebrow={`${t(S.live.code)} · ${code}`} title={t(S.live.eyebrow)} />
        {state === undefined ? (
          <Row style={{ gap: 10, alignItems: 'center' }}>
            <ActivityIndicator color={colors.ochre} />
            <Txt variant="body">{t(status === 'offline' ? S.live.offline : S.live.connecting)}</Txt>
          </Row>
        ) : !state || !site ? (
          <>
            <Txt variant="body">{t(ended ? S.live.ended : S.live.notFound)}</Txt>
            <Button label={t(S.live.back)} kind="outline" onPress={leave} />
          </>
        ) : (
          <>
            <Txt variant="heading">{t(S.live.how)}</Txt>
            <Choice icon="vr" title={t(S.live.glasses)} hint={t(S.live.glassesHint)} onPress={() => setMode('glasses')} />
            <Choice icon="phone" title={t(S.live.phone)} hint={t(S.live.phoneHint)} onPress={() => setMode('phone')} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function Choice({ icon, title, hint, onPress }: { icon: IconName; title: string; hint: string; onPress: () => void }) {
  const { start, rtl } = useI18n();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <Row style={[card, { gap: 14, alignItems: 'center', borderWidth: 1.5, borderColor: colors.sandBtn }]}>
        <Icon name={icon} size={34} color={colors.sandBtn} strokeWidth={1.5} />
        <View style={[{ flex: 1 }, start]}>
          <Txt variant="heading">{title}</Txt>
          <Txt variant="small" color={colors.muted}>
            {hint}
          </Txt>
        </View>
        <Icon name={rtl ? 'forward' : 'back'} size={20} color={colors.sandBtn} />
      </Row>
    </Pressable>
  );
}
