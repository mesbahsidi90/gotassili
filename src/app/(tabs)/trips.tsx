import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HubHeader, NextCard, Segments } from '@/components/hub';
import { Icon, Row, SectionTitle, Txt } from '@/components/kit';
import { OfferCard } from '@/components/offer-card';
import { Slider } from '@/components/slider';
import { AgencySlide } from '@/components/slides';
import { StaysList } from '@/components/stays-list';
import { useModeFilter } from '@/components/trip-modes';
import { useContent } from '@/content';
import { VISIT } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { track } from '@/stats';
import { colors } from '@/theme';

type View2 = 'trips' | 'stays';

/**
 * Trips and stays: what the licensed agencies offer and where to sleep, side by side.
 * `/trips?view=stays` opens on the stays; booking is with the agency or the place.
 */
export default function Trips() {
  const { t, rtl, start } = useI18n();
  const { offers, agencies } = useContent();
  const { shown, filter } = useModeFilter(offers);

  const { view } = useLocalSearchParams<{ view?: string }>();
  // a link with ?view= picks the section; a tap on the switch overrides it until the next link
  const [choice, setChoice] = useState<{ from?: string; v: View2 } | null>(null);
  const tab: View2 = choice && choice.from === view ? choice.v : view === 'stays' ? 'stays' : 'trips';
  const pick = (v: View2) => setChoice({ from: view, v });

  useEffect(() => track(tab === 'stays' ? 'stays' : 'offers'), [tab]);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 20, gap: 16, paddingBottom: 32 }}>
        {tab === 'trips' ? (
          <HubHeader icon="camel" eyebrow={t(S.hub.trips.eyebrow)} title={t(S.hub.trips.title)} intro={t(S.hub.trips.intro)} />
        ) : (
          <HubHeader icon="tent" eyebrow={t(S.hub.stays.eyebrow)} title={t(S.hub.stays.title)} intro={t(S.hub.stays.intro)} />
        )}

        <Segments<View2>
          value={tab}
          onChange={pick}
          options={[
            { id: 'trips', label: t(S.hub.trips.title) },
            { id: 'stays', label: t(S.hub.stays.title) },
          ]}
        />

        {tab === 'stays' ? (
          <>
            <StaysList />
            <NextCard icon="camel" title={t(S.hub.next.trips2)} hint={t(S.hub.next.tripsHint)} to={{ pathname: '/trips', params: { view: 'trips' } }} />
          </>
        ) : (
          <>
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

        <SectionTitle>{`${t(S.visit.offers)}${shown.length ? ` · ${shown.length}` : ''}`}</SectionTitle>
        {filter}
        {offers.length === 0 ? (
          <Txt variant="body" color={colors.muted}>
            {t(S.hub.trips.empty)}
          </Txt>
        ) : (
          shown.map((o) => <OfferCard key={o.id} offer={o} agency={agencies.find((a) => a.id === o.agencyId)} />)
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

        <NextCard icon="tent" kind="sand" title={t(S.hub.next.stays)} hint={t(S.hub.next.staysHint)} to={{ pathname: '/trips', params: { view: 'stays' } }} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
