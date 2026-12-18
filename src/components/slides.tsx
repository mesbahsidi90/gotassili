import { router } from 'expo-router';
import { useEffect } from 'react';
import { Linking, View } from 'react-native';

import { Button, card, Icon, Pill, Row, Txt } from '@/components/kit';
import { PhotoSlide } from '@/components/photo-slide';
import type { Agency } from '@/content';
import { PHOTOS } from '@/data/photos';
import type { Fact, Place } from '@/data/places';
import type { Stay } from '@/data/stays';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { track, trackAgency } from '@/stats';
import { colors, fonts } from '@/theme';

/** Slide cards for the Experiences and Visit sliders. Same height in a row, so they line up. */
const slide = [card, { flex: 1, minHeight: 210, gap: 8 }] as const;
const digits = (s: string) => s.replace(/[^\d+]/g, '');
const open = (key: string, url: string) => {
  track(key);
  Linking.openURL(url).catch(() => {});
};

export function FactSlide({ fact }: { fact: Fact }) {
  const { t, start } = useI18n();
  return (
    <View style={[...slide, { backgroundColor: colors.sandBtn }, start]}>
      <Txt style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 46, color: colors.ink, writingDirection: 'ltr' }}>{fact.figure}</Txt>
      <Txt variant="heading" color={colors.ink}>
        {t(fact.label)}
      </Txt>
      <Txt variant="small" color="#5A4535" style={{ lineHeight: 22 }}>
        {t(fact.text)}
      </Txt>
    </View>
  );
}

export function PlaceSlide({ place }: { place: Place }) {
  const { t, start } = useI18n();
  if (place.photo)
    return (
      <PhotoSlide photo={PHOTOS[place.photo]} title={t(place.name)} subtitle={t(place.where)} height={170}>
        <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 22 }}>
          {t(place.text)}
        </Txt>
      </PhotoSlide>
    );
  return (
    <View style={[...slide, start]}>
      <Row style={{ gap: 12, alignItems: 'center' }}>
        <View style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: colors.ochre, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={place.icon} size={26} color={colors.ochre} strokeWidth={1.5} />
        </View>
        <View style={[{ flex: 1 }, start]}>
          <Txt variant="heading">{t(place.name)}</Txt>
          <Txt variant="tiny">{t(place.where)}</Txt>
        </View>
      </Row>
      <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 22 }}>
        {t(place.text)}
      </Txt>
    </View>
  );
}

export function StaySlide({ stay }: { stay: Stay }) {
  const { t, start } = useI18n();
  const key = `stay_${stay.id}`;
  return (
    <View style={[...slide, { minHeight: 120 }, start]}>
      <Row style={{ gap: 12, alignItems: 'center' }}>
        <Icon name="bed" size={26} color={colors.ochre} strokeWidth={1.5} />
        <View style={[{ flex: 1 }, start]}>
          <Txt variant="heading" style={{ writingDirection: 'ltr' }}>
            {stay.name}
          </Txt>
          <Txt variant="tiny">{t(stay.area)}</Txt>
        </View>
        <Pill tone="plain" label={t(S.stays[stay.kind] ?? S.stays.hotel)} />
      </Row>
      <Txt variant="small" color={colors.textSoft} style={{ flex: 1 }}>
        {t(stay.description)}
      </Txt>
      {stay.phone || stay.whatsapp || stay.website ? (
        <Row style={{ gap: 8 }}>
          {stay.phone ? <Button label={t(S.offers.call)} kind="outline" style={{ flex: 1 }} onPress={() => open(key, `tel:${digits(stay.phone)}`)} /> : null}
          {stay.whatsapp ? <Button label={t(S.offers.whatsapp)} style={{ flex: 1 }} onPress={() => open(key, `https://wa.me/${digits(stay.whatsapp).replace(/^\+/, '')}`)} /> : null}
          {!stay.phone && !stay.whatsapp && stay.website ? <Button label={t(S.stays.website)} kind="outline" style={{ flex: 1 }} onPress={() => open(key, stay.website)} /> : null}
        </Row>
      ) : null}
    </View>
  );
}

export function AgencySlide({ agency, trips }: { agency: Agency; trips: number }) {
  const { t, start } = useI18n();
  const key = `agency_${agency.id}`;
  useEffect(() => trackAgency(agency.id, 'v'), [agency.id]);
  const contact = (url: string) => {
    trackAgency(agency.id, 'c');
    open(key, url);
  };
  return (
    <View style={[...slide, start]}>
      <Row style={{ gap: 12, alignItems: 'center' }}>
        <Icon name="building" size={26} color={colors.ochre} strokeWidth={1.5} />
        <View style={[{ flex: 1 }, start]}>
          <Txt variant="heading">{agency.name}</Txt>
          {agency.city ? <Txt variant="tiny">{agency.city}</Txt> : null}
        </View>
      </Row>
      {agency.verified ? (
        <Row style={{ gap: 6 }}>
          <Pill tone="green" label={t(S.offers.verified)} />
        </Row>
      ) : null}
      <Txt variant="small" color={colors.textSoft} style={{ flex: 1 }} numberOfLines={4}>
        {t(agency.description)}
      </Txt>
      <Row style={{ gap: 8 }}>
        {agency.whatsapp ? (
          <Button label={t(S.offers.whatsapp)} style={{ flex: 1 }} onPress={() => contact(`https://wa.me/${digits(agency.whatsapp).replace(/^\+/, '')}`)} />
        ) : agency.phone ? (
          <Button label={t(S.offers.call)} style={{ flex: 1 }} onPress={() => contact(`tel:${digits(agency.phone)}`)} />
        ) : null}
        {trips > 0 ? (
          <Button label={`${t(S.agencies.trips)} (${trips})`} kind="outline" style={{ flex: 1 }} onPress={() => router.push('/offers')} />
        ) : (
          <Button label={t(S.request.open)} kind="outline" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/request', params: { agencyId: agency.id } })} />
        )}
      </Row>
    </View>
  );
}
