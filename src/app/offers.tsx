import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { NextCard } from '@/components/hub';
import { PageHeader, Txt } from '@/components/kit';
import { OfferCard } from '@/components/offer-card';
import { useModeFilter } from '@/components/trip-modes';
import { useContent } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { track } from '@/stats';
import { colors } from '@/theme';

/** Trips offered by travel agencies, managed in the admin dashboard. Booking is with the agency. */
export default function Offers() {
  const { t } = useI18n();
  const { offers, agencies } = useContent();
  const { shown, filter } = useModeFilter(offers);

  useEffect(() => track('offers'), []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 16, paddingBottom: 32 }}>
        <PageHeader eyebrow={t(S.offers.eyebrow)} title={t(S.offers.title)} />
        <Txt variant="body" style={{ marginTop: 6 }}>
          {t(S.offers.intro)}
        </Txt>
        {filter}
        {offers.length === 0 ? (
          <Txt variant="body" color={colors.muted}>
            {t(S.offers.empty)}
          </Txt>
        ) : (
          shown.map((o) => <OfferCard key={o.id} offer={o} agency={agencies.find((a) => a.id === o.agencyId)} />)
        )}
        <NextCard icon="tent" title={t(S.hub.next.stays)} hint={t(S.hub.next.staysHint)} to={{ pathname: '/trips', params: { view: 'stays' } }} />
      </ScrollView>
    </SafeAreaView>
  );
}
