import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HubHeader, NextCard } from '@/components/hub';
import { Icon, Row, SectionTitle, Txt } from '@/components/kit';
import { OfferCard } from '@/components/offer-card';
import { Slider } from '@/components/slider';
import { AgencySlide } from '@/components/slides';
import { useContent } from '@/content';
import { VISIT } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { track } from '@/stats';
import { colors } from '@/theme';

/** Trips: what the licensed agencies offer, the agencies themselves, and the trip planner. Booking is with the agency. */
export default function Trips() {
  const { t, rtl, start } = useI18n();
  const { offers, agencies } = useContent();

  useEffect(() => track('offers'), []);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 20, gap: 16, paddingBottom: 32 }}>
        <HubHeader icon="camel" eyebrow={t(S.hub.trips.eyebrow)} title={t(S.hub.trips.title)} intro={t(S.hub.trips.intro)} />

        <Pressable accessibilityRole="button" onPress={() => router.push('/planner')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <Row style={{ backgroundColor: colors.sandBtn, borderRadius: 10, padding: 16, gap: 14, alignItems: 'center' }}>
            <Icon name="route" size={30} color={colors.ink} strokeWidth={1.5} />
            <View style={[{ flex: 1 }, start]}>
              <Txt variant="heading" color={colors.ink}>
                {t(S.visit.planner)}
              </Txt>
              <Txt variant="small" color="#5A4535">
                {t(S.visit.plannerHint)}
              </Txt>
            </View>
            <Icon name={rtl ? 'forward' : 'back'} size={20} color={colors.ink} />
          </Row>
        </Pressable>

        <SectionTitle>{`${t(S.visit.offers)}${offers.length ? ` · ${offers.length}` : ''}`}</SectionTitle>
        {offers.length === 0 ? (
          <Txt variant="body" color={colors.muted}>
            {t(S.hub.trips.empty)}
          </Txt>
        ) : (
          offers.map((o) => <OfferCard key={o.id} offer={o} agency={agencies.find((a) => a.id === o.agencyId)} />)
        )}

        {agencies.length > 0 ? (
          <>
            <SectionTitle>{t(S.agencies.title)}</SectionTitle>
            <Slider items={agencies} keyOf={(a) => a.id} render={(a) => <AgencySlide agency={a} trips={offers.filter((o) => o.agencyId === a.id).length} />} />
          </>
        ) : null}

        <View style={{ borderWidth: 1, borderColor: colors.ochre, borderRadius: 10, padding: 16, gap: 10 }}>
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

        <NextCard icon="tent" kind="sand" title={t(S.hub.next.stays)} hint={t(S.hub.next.staysHint)} to="/stays" />
      </ScrollView>
    </SafeAreaView>
  );
}
