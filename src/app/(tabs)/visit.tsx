import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { card, Icon, PageHeader, Row, SectionTitle, Txt, type IconName } from '@/components/kit';
import { Slider } from '@/components/slider';
import { AgencySlide, StaySlide } from '@/components/slides';
import { useContent } from '@/content';
import { VISIT } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors } from '@/theme';

/** Visit: how to get there, when to go, what to bring, and how to protect the sites. */
export default function Visit() {
  const { t, rtl, start } = useI18n();
  const { offers, agencies, stays } = useContent();
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 28, gap: 18, paddingBottom: 32 }}>
        <PageHeader eyebrow={t(VISIT.eyebrow)} title={t(VISIT.title)} />
        <Txt variant="body" style={{ marginTop: 6 }}>
          {t(VISIT.intro)}
        </Txt>

        <Pressable accessibilityRole="button" onPress={() => router.push('/map')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <Row style={{ backgroundColor: colors.sandBtn, borderRadius: 6, padding: 16, gap: 14, alignItems: 'center' }}>
            <Icon name="map" size={30} color={colors.ink} strokeWidth={1.5} />
            <View style={[{ flex: 1 }, start]}>
              <Txt variant="heading" color={colors.ink}>
                {t(S.visit.map)}
              </Txt>
              <Txt variant="small" color="#5A4535">
                {t(S.visit.mapHint)}
              </Txt>
            </View>
            <Icon name={rtl ? 'forward' : 'back'} size={20} color={colors.ink} />
          </Row>
        </Pressable>

        <Pressable accessibilityRole="button" onPress={() => router.push('/planner')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <Row style={{ borderWidth: 1.5, borderColor: colors.sandBtn, borderRadius: 6, padding: 16, gap: 14, alignItems: 'center' }}>
            <Icon name="route" size={30} color={colors.sandBtn} strokeWidth={1.5} />
            <View style={[{ flex: 1 }, start]}>
              <Txt variant="heading">{t(S.visit.planner)}</Txt>
              <Txt variant="small" color={colors.muted}>
                {t(S.visit.plannerHint)}
              </Txt>
            </View>
            <Icon name={rtl ? 'forward' : 'back'} size={20} color={colors.sandBtn} />
          </Row>
        </Pressable>

        <Pressable accessibilityRole="button" onPress={() => router.push('/live')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <Row style={{ borderWidth: 1.5, borderColor: colors.sandBtn, borderRadius: 6, padding: 16, gap: 14, alignItems: 'center' }}>
            <Icon name="vr" size={30} color={colors.sandBtn} strokeWidth={1.5} />
            <View style={[{ flex: 1 }, start]}>
              <Txt variant="heading">{t(S.visit.live)}</Txt>
              <Txt variant="small" color={colors.muted}>
                {t(S.visit.liveHint)}
              </Txt>
            </View>
            <Icon name={rtl ? 'forward' : 'back'} size={20} color={colors.sandBtn} />
          </Row>
        </Pressable>

        <SectionTitle>{t(S.stays.title)}</SectionTitle>
        <Slider items={stays} keyOf={(h) => h.id} render={(h) => <StaySlide stay={h} />} />
        <Txt variant="tiny">{t(S.stays.check)}</Txt>

        {agencies.length > 0 ? (
          <>
            <SectionTitle>{t(S.agencies.title)}</SectionTitle>
            <Slider
              items={agencies}
              keyOf={(a) => a.id}
              render={(a) => <AgencySlide agency={a} trips={offers.filter((o) => o.agencyId === a.id).length} />}
            />
          </>
        ) : null}

        {offers.length > 0 && (
          <Pressable accessibilityRole="button" onPress={() => router.push('/offers')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
            <Row style={{ borderWidth: 1.5, borderColor: colors.sandBtn, borderRadius: 6, padding: 16, gap: 14, alignItems: 'center' }}>
              <Icon name="guide" size={30} color={colors.sandBtn} strokeWidth={1.5} />
              <View style={[{ flex: 1 }, start]}>
                <Txt variant="heading">{t(S.visit.offers)}</Txt>
                <Txt variant="small" color={colors.muted}>
                  {t(S.visit.offersHint)} · {offers.length}
                </Txt>
              </View>
              <Icon name={rtl ? 'forward' : 'back'} size={20} color={colors.sandBtn} />
            </Row>
          </Pressable>
        )}

        <View style={{ gap: 10 }}>
          {VISIT.items.map((item) => (
            <Row key={item.icon} style={[card, { gap: 14, alignItems: 'flex-start' }]}>
              <Icon name={item.icon as IconName} size={28} color={colors.ochre} strokeWidth={1.5} />
              <View style={[{ flex: 1, gap: 2 }, start]}>
                <Txt variant="heading">{t(item.title)}</Txt>
                <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 22 }}>
                  {t(item.text)}
                </Txt>
              </View>
            </Row>
          ))}
        </View>

        <View style={{ borderWidth: 1, borderColor: colors.ochre, borderRadius: 6, padding: 16, gap: 10 }}>
          <Row style={{ gap: 10, alignItems: 'center' }}>
            <Icon name="shield" size={24} color={colors.ochre} />
            <Txt variant="title">{t(S.visit.protect)}</Txt>
          </Row>
          {VISIT.rules.map((r) => (
            <Row key={r.ar} style={{ gap: 10, alignItems: 'flex-start' }}>
              <View style={{ marginTop: 3 }}>
                <Icon name="check" size={16} color={colors.ochre} strokeWidth={2} />
              </View>
              <Txt variant="small" color={colors.textSoft} style={{ flex: 1, lineHeight: 22 }}>
                {t(r)}
              </Txt>
            </Row>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
