import { useEffect } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Button, card, PageHeader, Pill, Row, Txt } from '@/components/kit';
import { useContent, type Agency, type Offer } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { track } from '@/stats';
import { colors } from '@/theme';

/** Trips offered by travel agencies, managed in the admin dashboard. Booking is with the agency. */
export default function Offers() {
  const { t } = useI18n();
  const { offers, agencies } = useContent();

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
        {offers.length === 0 ? (
          <Txt variant="body" color={colors.muted}>
            {t(S.offers.empty)}
          </Txt>
        ) : (
          offers.map((o) => <OfferCard key={o.id} offer={o} agency={agencies.find((a) => a.id === o.agencyId)} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const price = new Intl.NumberFormat('fr-DZ');

function OfferCard({ offer, agency }: { offer: Offer; agency?: Agency }) {
  const { t, start } = useI18n();
  const { sites } = useContent();
  const names = offer.sites.map((id) => sites.find((s) => s.id === id)).filter((s) => s !== undefined).map((s) => t(s.name));
  const digits = (n: string) => n.replace(/[^\d+]/g, '');
  const contact = (url: string) => {
    track(`offer_${offer.id}`);
    Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={[card, { gap: 10 }, start]}>
      <Row style={{ gap: 8, flexWrap: 'wrap' }}>
        <Pill label={`${offer.days} ${t(offer.days === 1 ? S.offers.day : S.offers.days)}`} />
        <Pill tone="plain" label={offer.priceDzd ? `${price.format(offer.priceDzd)} ${t(S.offers.dzd)}` : t(S.offers.onRequest)} />
        {agency?.verified ? <Pill tone="green" label={t(S.offers.verified)} /> : null}
      </Row>
      <Txt variant="title">{t(offer.title)}</Txt>
      {agency ? (
        <Txt variant="small" color={colors.ochre}>
          {agency.name} · {agency.city}
        </Txt>
      ) : null}
      {t(offer.description) ? (
        <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 22 }}>
          {t(offer.description)}
        </Txt>
      ) : null}
      {names.length > 0 ? (
        <Txt variant="small" color={colors.muted}>
          {names.join(' · ')}
        </Txt>
      ) : null}
      {t(offer.season) ? (
        <Txt variant="tiny" color={colors.muted}>
          {t(offer.season)}
        </Txt>
      ) : null}
      {agency && (agency.phone || agency.whatsapp) ? (
        <Row style={{ gap: 10, marginTop: 4 }}>
          {agency.phone ? <Button label={t(S.offers.call)} icon="speech" kind="outline" style={{ flex: 1 }} onPress={() => contact(`tel:${digits(agency.phone)}`)} /> : null}
          {agency.whatsapp ? (
            <Button label={t(S.offers.whatsapp)} kind="sand" style={{ flex: 1 }} onPress={() => contact(`https://wa.me/${digits(agency.whatsapp).replace(/^\+/, '')}`)} />
          ) : null}
        </Row>
      ) : null}
    </View>
  );
}
