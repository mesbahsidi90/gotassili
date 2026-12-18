import { router } from 'expo-router';
import { useEffect } from 'react';
import { Linking, View } from 'react-native';

import { Button, card, Pill, Row, Txt } from '@/components/kit';
import { useContent, type Agency, type Offer } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { track, trackAgency } from '@/stats';
import { colors } from '@/theme';

const price = new Intl.NumberFormat('fr-DZ');

/** A trip package with its agency and call / WhatsApp buttons. */
export function OfferCard({ offer, agency: given }: { offer: Offer; agency?: Agency }) {
  const { t, start } = useI18n();
  const { sites, agencies } = useContent();
  const agency = given ?? agencies.find((a) => a.id === offer.agencyId);
  const names = offer.sites.map((id) => sites.find((s) => s.id === id)).filter((s) => s !== undefined).map((s) => t(s.name));
  const digits = (n: string) => n.replace(/[^\d+]/g, '');
  const contact = (url: string) => {
    track(`offer_${offer.id}`);
    trackAgency(offer.agencyId, 'c');
    Linking.openURL(url).catch(() => {});
  };
  useEffect(() => trackAgency(offer.agencyId, 'v'), [offer.agencyId]);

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
      {agency ? (
        <Button
          label={t(S.request.open)}
          icon="calendar"
          style={{ marginTop: 4 }}
          onPress={() => router.push({ pathname: '/request', params: { agencyId: agency.id, offerId: offer.id } })}
        />
      ) : null}
      {agency && (agency.phone || agency.whatsapp) ? (
        <Row style={{ gap: 10 }}>
          {agency.phone ? <Button label={t(S.offers.call)} icon="speech" kind="outline" style={{ flex: 1 }} onPress={() => contact(`tel:${digits(agency.phone)}`)} /> : null}
          {agency.whatsapp ? (
            <Button label={t(S.offers.whatsapp)} kind="sand" style={{ flex: 1 }} onPress={() => contact(`https://wa.me/${digits(agency.whatsapp).replace(/^\+/, '')}`)} />
          ) : null}
        </Row>
      ) : null}
    </View>
  );
}
