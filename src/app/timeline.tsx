import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { card, Icon, PageHeader, Pill, Row, Txt } from '@/components/kit';
import { useSites } from '@/content';
import { S } from '@/data/strings';
import { TIMELINE } from '@/data/timeline';
import { useI18n } from '@/i18n';
import { track } from '@/stats';
import { colors } from '@/theme';

/** "A journey through time": the periods of Tassili rock art, oldest first. */
export default function Timeline() {
  const { t, start } = useI18n();
  const sites = useSites();

  useEffect(() => track('timeline'), []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 16, paddingBottom: 36 }}>
        <PageHeader eyebrow={t(S.timeline.eyebrow)} title={t(S.timeline.title)} />
        <Txt variant="body" style={{ marginTop: 6 }}>
          {t(S.timeline.intro)}
        </Txt>

        <View style={{ marginTop: 6 }}>
          {TIMELINE.map((p, i) => {
            const last = i === TIMELINE.length - 1;
            const here = p.sites.map((id) => sites.find((s) => s.id === id)).filter((s) => s !== undefined);
            return (
              <Row key={p.id} style={{ gap: 14, alignItems: 'stretch' }}>
                {/* rail: period icon on a line running from the oldest to today */}
                <View style={{ width: 52, alignItems: 'center' }}>
                  <View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: colors.ochre, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={p.icon} size={28} color={colors.ochre} strokeWidth={1.5} />
                  </View>
                  {!last && <View style={{ flex: 1, width: 2, backgroundColor: colors.line, marginVertical: 4 }} />}
                </View>
                <View style={[card, { flex: 1, gap: 8, marginBottom: last ? 0 : 16 }, start]}>
                  <Txt variant="tiny" color={colors.ochre}>
                    {t(p.when)}
                  </Txt>
                  <Txt variant="title">{t(p.name)}</Txt>
                  <Row style={{ gap: 6 }}>
                    <Pill tone="plain" label={t(p.climate)} />
                  </Row>
                  <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 23 }}>
                    {t(p.text)}
                  </Txt>
                  {here.length > 0 && (
                    <View style={[{ gap: 6, marginTop: 2 }, start]}>
                      <Txt variant="tiny">{t(S.timeline.seeIt)}</Txt>
                      <Row style={{ gap: 8, flexWrap: 'wrap' }}>
                        {here.map((s) => (
                          <Pressable
                            key={s.id}
                            accessibilityRole="button"
                            onPress={() => router.push({ pathname: '/site/[id]', params: { id: s.id } })}
                            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, borderWidth: 1, borderColor: colors.sandBtn, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 3 })}>
                            <Txt variant="tiny" color={colors.sandBtn}>
                              {t(s.name)}
                            </Txt>
                          </Pressable>
                        ))}
                      </Row>
                    </View>
                  )}
                </View>
              </Row>
            );
          })}
        </View>

        <Txt variant="tiny" style={{ marginTop: 4 }}>
          {t(S.timeline.note)}
        </Txt>
      </ScrollView>
    </SafeAreaView>
  );
}
