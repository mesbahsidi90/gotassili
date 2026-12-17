import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Button, card, Icon, PageHeader, Row, SectionTitle, Txt } from '@/components/kit';
import { Qr } from '@/components/qr';
import { useSites } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { useAwake } from '@/keep-awake';
import { countViewers, createSession, endSession, moveSession, STALE_MS, watchSession, type LiveState } from '@/live/session';
import { track } from '@/stats';
import { colors, fonts } from '@/theme';

const KEY = 'rouh-tassili/guide/v1';
/** Opens the code for visitors who scan it with the phone camera (page on Firebase Hosting). */
const joinUrl = (code: string) => `https://rouh-tassili.web.app/live/${code}`;

/**
 * Guide console: open a live session, show its code, and pick the site and the point that
 * every visitor's headset or phone shows. The session stays open if the app is closed.
 */
export default function Guide() {
  const { t, start } = useI18n();
  useAwake();
  const sites = useSites();
  const [code, setCode] = useState<string | null | undefined>(undefined);
  const [state, setState] = useState<LiveState | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  // server clock minus ours, learned from the time stamps of our own moves
  const [skew, setSkew] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((c) => setCode(c))
      .catch(() => setCode(null));
  }, []);

  useEffect(() => {
    if (!code) return;
    let lastAt = 0;
    return watchSession(code, (s) => {
      if (!s || Date.now() - s.at > STALE_MS) {
        // ended elsewhere, or left open too long
        AsyncStorage.removeItem(KEY).catch(() => {});
        setCode(null);
        setState(null);
        return;
      }
      if (s.at !== lastAt) {
        lastAt = s.at;
        setSkew(s.at - Date.now());
        setNow(Date.now());
      }
      setState(s);
    });
  }, [code]);

  // refresh the viewer count; every 10 min, keep the session from looking abandoned
  useEffect(() => {
    if (!code) return;
    let n = 0;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (++n % 40 === 0) moveSession(code, {}).catch(() => {});
    }, 15_000);
    return () => clearInterval(timer);
  }, [code]);

  const run = async (job: () => Promise<unknown>) => {
    setBusy(true);
    setFailed(false);
    try {
      await job();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const open = () =>
    run(async () => {
      const c = await createSession(sites[0]?.id ?? 'sefar');
      await AsyncStorage.setItem(KEY, c);
      track('guide');
      setCode(c);
    });

  const finish = () => {
    if (!confirmEnd) {
      setConfirmEnd(true);
      return;
    }
    setConfirmEnd(false);
    if (!code) return;
    run(async () => {
      await endSession(code);
      await AsyncStorage.removeItem(KEY);
      setCode(null);
      setState(null);
    });
  };

  const site = sites.find((s) => s.id === state?.site);
  const viewers = countViewers(state, now + skew);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 16, paddingBottom: 40 }}>
        <PageHeader eyebrow={t(S.guide.eyebrow)} title={t(S.guide.title)} />

        {code === undefined || (code && !state) ? (
          <ActivityIndicator color={colors.ochre} style={{ marginTop: 20 }} />
        ) : !code ? (
          <>
            <Txt variant="body">{t(S.guide.intro)}</Txt>
            <Button label={t(S.guide.start)} icon="group" onPress={() => !busy && open()} style={{ opacity: busy ? 0.6 : 1 }} />
            <Txt variant="small" color={colors.muted}>
              {t(S.guide.beta)}
            </Txt>
          </>
        ) : (
          <>
            {/* code + QR for the visitors */}
            <View style={[card, { alignItems: 'center', gap: 10 }]}>
              <Txt variant="tiny">{t(S.guide.code)}</Txt>
              <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 44, lineHeight: 56, letterSpacing: 10, color: colors.text, writingDirection: 'ltr' }}>{code}</Txt>
              <Qr value={joinUrl(code)} size={170} />
              <Txt variant="small" color={colors.muted} style={{ textAlign: 'center' }}>
                {t(S.guide.scan)}
              </Txt>
              <Row style={{ gap: 8, alignItems: 'center' }}>
                <Icon name="group" size={18} color={colors.ochre} />
                <Txt variant="heading" color={colors.ochre}>
                  {`${t(S.guide.viewers)}: ${viewers}`}
                </Txt>
              </Row>
            </View>

            <SectionTitle>{t(S.guide.site)}</SectionTitle>
            <Row style={{ gap: 8, flexWrap: 'wrap' }}>
              {sites.map((s) => {
                const on = s.id === state?.site;
                return (
                  <Pressable
                    key={s.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => !on && run(() => moveSession(code, { site: s.id, spot: -1 }))}
                    style={{ borderWidth: 1.5, borderColor: on ? colors.ochre : colors.line, backgroundColor: on ? colors.ochre : 'transparent', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
                    <Txt variant="small" color={on ? colors.ink : colors.text}>
                      {t(s.name)}
                    </Txt>
                  </Pressable>
                );
              })}
            </Row>

            {site && site.hotspots.length > 0 ? (
              <>
                <SectionTitle>{t(S.guide.points)}</SectionTitle>
                <View style={{ gap: 8 }}>
                  {site.hotspots.map((h, i) => {
                    const on = state?.spot === i;
                    return (
                      <Pressable
                        key={`${site.id}-${i}`}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: on }}
                        onPress={() => run(() => moveSession(code, { spot: on ? -1 : i }))}
                        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
                        <Row style={[card, { gap: 12, alignItems: 'center', paddingVertical: 12, borderWidth: 1.5, borderColor: on ? colors.ochre : 'transparent' }]}>
                          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: on ? colors.ochre : 'transparent', borderWidth: 1.5, borderColor: colors.ochre, alignItems: 'center', justifyContent: 'center' }}>
                            <Txt variant="small" color={on ? colors.ink : colors.ochre}>
                              {String(i + 1)}
                            </Txt>
                          </View>
                          <Txt variant="heading" style={[{ flex: 1, fontSize: 15 }, start]}>
                            {t(h.title)}
                          </Txt>
                        </Row>
                      </Pressable>
                    );
                  })}
                  <Button label={t(S.guide.none)} kind="outline" onPress={() => run(() => moveSession(code, { spot: -1 }))} style={{ opacity: state?.spot === -1 ? 0.5 : 1 }} />
                </View>
              </>
            ) : null}

            <Button label={t(confirmEnd ? S.guide.endConfirm : S.guide.end)} kind="outline" icon="close" onPress={finish} style={{ marginTop: 18 }} />
          </>
        )}
        {failed ? (
          <Txt variant="small" color={colors.ochre}>
            {t(S.guide.failed)}
          </Txt>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
