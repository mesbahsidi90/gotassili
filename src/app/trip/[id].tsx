import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Fade } from '@/components/fade';
import { Button, Icon, Pill, Row, SectionTitle, Txt, type IconName } from '@/components/kit';
import { ModePills } from '@/components/trip-modes';
import { TabIcon } from '@/components/tab-icons';
import { useContent, type Offer } from '@/content';
import { PHOTOS } from '@/data/photos';
import { S } from '@/data/strings';
import { departureDates, seatsLeft } from '@/data/departures';
import { coverOf, fromPrice, money } from '@/data/trip-price';
import { useI18n } from '@/i18n';
import { track, trackAgency } from '@/stats';
import { colors, fonts } from '@/theme';

/** A trip's own page: the agency's full program, laid out to read like a travel brochure. */
export default function Trip() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { offers } = useContent();
  const offer = offers.find((o) => o.id === id);
  if (!offer) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, padding: 22, paddingTop: 80 }}>
        <BackButton style={{ position: 'absolute', top: 40 }} />
      </View>
    );
  }
  return <TripView offer={offer} />;
}

function TripView({ offer }: { offer: Offer }) {
  const { t, start, lang, rtl } = useI18n();
  const insets = useSafeAreaInsets();
  const { agencies, sites, departures } = useContent();
  const dates = departures.filter((d) => d.offerId === offer.id).slice(0, 6);
  const agency = agencies.find((a) => a.id === offer.agencyId);
  const cover = coverOf(offer) ?? PHOTOS.hero.src;
  const price = fromPrice(offer);
  const program = offer.program ?? [];
  const camps = program.filter((d) => d.night && /تخييم|bivouac|camp/i.test(`${d.night.ar} ${d.night.fr} ${d.night.en ?? ''}`)).length;
  const linked = offer.sites.map((s) => sites.find((x) => x.id === s)).filter((s) => s !== undefined);
  const n = (l: Parameters<typeof t>[0], v: number) => t(l).replace('{n}', String(v));

  useEffect(() => {
    track(`trip_${offer.id}`);
    trackAgency(offer.agencyId, 'v');
  }, [offer.id, offer.agencyId]);

  const book = (departureId?: string) =>
    agency && router.push({ pathname: '/request', params: { agencyId: agency.id, offerId: offer.id, ...(departureId ? { departureId } : {}) } });
  const whatsapp = () => {
    if (!agency?.whatsapp) return;
    trackAgency(offer.agencyId, 'c');
    Linking.openURL(`https://wa.me/${agency.whatsapp.replace(/[^\d]/g, '')}`).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        {/* cover, with the title over it */}
        <View style={{ height: 420, backgroundColor: colors.surface }}>
          <Image source={cover} contentFit="cover" transition={250} style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(13,8,6,.18)' }]} />
          <Fade color={colors.bg} max={1} style={{ height: 260 }} />
          <BackButton style={{ position: 'absolute', top: insets.top + 6 }} />
          <View style={[{ position: 'absolute', left: 22, right: 22, bottom: 18, gap: 8 }, start]}>
            <Row style={{ gap: 8, flexWrap: 'wrap' }}>
              <Pill label={`${offer.days} ${t(offer.days === 1 ? S.offers.day : S.offers.days)}`} />
              <ModePills offer={offer} />
              {camps ? <Pill tone="plain" label={n(S.trip.nights, camps)} /> : null}
              {agency?.verified ? <Pill tone="green" label={t(S.offers.verified)} /> : null}
            </Row>
            <Txt variant="hero" style={{ fontSize: 34, lineHeight: 46 }}>
              {t(offer.title)}
            </Txt>
            {agency ? (
              <Row style={{ alignItems: 'center', gap: 8 }}>
                {agency.logo ? <Image source={{ uri: agency.logo }} contentFit="cover" style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surface }} /> : null}
                <Txt variant="small" color={colors.ochre} style={{ fontFamily: fonts.bodySemi, flexShrink: 1 }}>
                  {t(S.trip.by)} {agency.name} · {agency.city}
                </Txt>
              </Row>
            ) : null}
          </View>
        </View>

        <View style={{ paddingHorizontal: 22, gap: 22 }}>
          {/* three facts */}
          <Row style={{ gap: 10 }}>
            <Fact icon="calendar" label={t(S.trip.days)} value={`${offer.days} ${t(offer.days === 1 ? S.offers.day : S.offers.days)}`} />
            <Fact icon="bag" label={t(S.trip.price)} value={price ? `${t(S.offers.from)} ${price}` : t(S.offers.onRequest)} />
            {t(offer.season) ? <Fact icon="sun" label={t(S.trip.when)} value={t(offer.season)} /> : null}
          </Row>

          {/* dated departures published by the agency, with the seats left */}
          {dates.length && agency ? (
            <View style={{ gap: 10 }}>
              <SectionTitle>{t(S.trip.departures)}</SectionTitle>
              <Txt variant="tiny" color={colors.muted} style={start}>
                {t(S.trip.departuresHint)}
              </Txt>
              {dates.map((d) => {
                const left = seatsLeft(d);
                return (
                  <Pressable
                    key={d.id}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: left === 0 }}
                    disabled={left === 0}
                    onPress={() => book(d.id)}
                    style={({ pressed }) => ({ opacity: left === 0 ? 0.55 : pressed ? 0.85 : 1 })}>
                    <Row style={{ alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: colors.line }}>
                      <Icon name="calendar" size={22} color={colors.ochre} />
                      <View style={[{ flex: 1 }, start]}>
                        <Txt variant="heading" style={{ fontSize: 15, lineHeight: 22 }}>
                          {departureDates(d, lang)}
                        </Txt>
                        <Txt variant="tiny" color={left === 0 ? colors.muted : left <= 2 ? colors.ochre : '#8FC587'}>
                          {left === 0 ? t(S.trip.full) : left === 1 ? t(S.trip.oneSeat) : n(S.trip.seatsLeft, left)}
                        </Txt>
                      </View>
                      {left > 0 ? <Icon name={rtl ? 'forward' : 'back'} size={18} color={colors.muted} /> : null}
                    </Row>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {t(offer.description) ? (
            <Txt variant="body" color={colors.textSoft} style={[{ lineHeight: 27 }, start]}>
              {t(offer.description)}
            </Txt>
          ) : null}

          {offer.stops?.length ? (
            <View style={{ gap: 10 }}>
              <SectionTitle>{t(S.trip.stops)}</SectionTitle>
              <Row style={{ flexWrap: 'wrap', gap: 8 }}>
                {offer.stops.map((s, i) => (
                  <Row key={`${s.ar}-${i}`} style={{ alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.line, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: colors.surface }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.ochre }} />
                    <Txt variant="small" color={colors.text}>
                      {t(s)}
                    </Txt>
                  </Row>
                ))}
              </Row>
            </View>
          ) : null}

          {/* the program, as a trail of days */}
          {program.length ? (
            <View style={{ gap: 14 }}>
              <SectionTitle>{t(S.trip.program)}</SectionTitle>
              <View>
                {program.map((d, i) => {
                  const last = i === program.length - 1;
                  return (
                    <Row key={i} style={{ gap: 14, alignItems: 'stretch' }}>
                      <View style={{ width: 44, alignItems: 'center' }}>
                        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: i === 0 || last ? colors.ochre : colors.surface, borderWidth: 2, borderColor: colors.ochre, alignItems: 'center', justifyContent: 'center' }}>
                          <Txt style={{ fontFamily: fonts.display, fontSize: 20, lineHeight: 28 }} color={i === 0 || last ? colors.ink : colors.ochre}>
                            {i + 1}
                          </Txt>
                        </View>
                        {!last ? <View style={{ flex: 1, width: 2, marginVertical: 4, borderStyle: 'dashed', borderWidth: 1, borderColor: 'rgba(224,138,87,.55)' }} /> : null}
                      </View>
                      <View style={[{ flex: 1, paddingBottom: last ? 0 : 22, gap: 6 }, start]}>
                        <Txt variant="tiny" color={colors.ochre} style={{ fontFamily: fonts.bodySemi }}>
                          {n(S.trip.day, i + 1)}
                        </Txt>
                        <Txt variant="title" style={{ fontSize: 19, lineHeight: 28 }}>
                          {t(d.title)}
                        </Txt>
                        <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 23 }}>
                          {t(d.text)}
                        </Txt>
                        {d.night && t(d.night) ? (
                          <Row style={{ gap: 8, alignItems: 'center', alignSelf: 'flex-start', marginTop: 4, backgroundColor: 'rgba(224,138,87,.12)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 }}>
                            <TabIcon name="tent" size={18} color={colors.ochre} />
                            <Txt variant="tiny" color={colors.ochre} style={{ fontFamily: fonts.bodySemi }}>
                              {t(d.night)}
                            </Txt>
                          </Row>
                        ) : null}
                      </View>
                    </Row>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* prices by group size */}
          {!offer.priceOnRequest && !offer.priceDzd && offer.priceTiers?.length ? (
            <View style={{ backgroundColor: colors.sandBtn, borderRadius: 14, padding: 18, gap: 10 }}>
              <Txt variant="heading" color={colors.ink}>
                {t(S.trip.prices)}
              </Txt>
              {offer.priceTiers.map((p) => (
                <Row key={p.people} style={{ justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(27,18,14,.15)', paddingTop: 10 }}>
                  <View style={start}>
                    <Txt variant="heading" color={colors.ink}>
                      {n(S.trip.people, p.people)}
                    </Txt>
                    <Txt variant="tiny" color="#5A4535">
                      {t(S.trip.total)} {money(p.perPerson * p.people, offer.currency)}
                    </Txt>
                  </View>
                  <Txt style={{ fontFamily: fonts.display, fontSize: 26, lineHeight: 36 }} color={colors.ink}>
                    {money(p.perPerson, offer.currency)}
                    <Txt variant="small" color="#5A4535">
                      {' '}
                      {t(S.offers.perPerson)}
                    </Txt>
                  </Txt>
                </Row>
              ))}
            </View>
          ) : null}

          {offer.includes?.length ? <CheckList title={t(S.trip.includes)} items={offer.includes.map((x) => t(x))} good /> : null}
          {offer.excludes?.length ? <CheckList title={t(S.trip.excludes)} items={offer.excludes.map((x) => t(x))} /> : null}

          {offer.bring?.length ? (
            <View style={{ gap: 10 }}>
              <SectionTitle>{t(S.trip.bring)}</SectionTitle>
              <Row style={{ flexWrap: 'wrap', gap: 8 }}>
                {offer.bring.map((b, i) => (
                  <View key={`${b.ar}-${i}`} style={{ backgroundColor: colors.surface, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7 }}>
                    <Txt variant="small" color={colors.textSoft}>
                      {t(b)}
                    </Txt>
                  </View>
                ))}
              </Row>
            </View>
          ) : null}

          {(offer.dates && t(offer.dates)) || (offer.payment && t(offer.payment)) ? (
            <View style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 16, gap: 14 }}>
              {offer.dates && t(offer.dates) ? <InfoLine icon="calendar" title={t(S.trip.dates)} text={t(offer.dates)} /> : null}
              {offer.payment && t(offer.payment) ? <InfoLine icon="bag" title={t(S.trip.payment)} text={t(offer.payment)} /> : null}
            </View>
          ) : null}

          {linked.length ? (
            <View style={{ gap: 10 }}>
              <SectionTitle>{t(S.trip.sites360)}</SectionTitle>
              {linked.map((s) => (
                <Pressable key={s.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/site/[id]', params: { id: s.id } })} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
                  <Row style={{ backgroundColor: colors.surface, borderRadius: 12, overflow: 'hidden', alignItems: 'center', gap: 12 }}>
                    <Image source={PHOTOS[s.id as keyof typeof PHOTOS]?.src} contentFit="cover" style={{ width: 92, height: 70 }} />
                    <View style={[{ flex: 1 }, start]}>
                      <Txt variant="heading">{t(s.name)}</Txt>
                      <Txt variant="tiny" color={colors.ochre}>
                        360°
                      </Txt>
                    </View>
                    <View style={{ paddingHorizontal: 14 }}>
                      <TabIcon name="archer" size={26} color={colors.ochre} />
                    </View>
                  </Row>
                </Pressable>
              ))}
            </View>
          ) : null}

          <Txt variant="tiny" color={colors.muted} style={start}>
            {t(S.trip.note)}
          </Txt>
        </View>
      </ScrollView>

      {/* booking bar */}
      {agency ? (
        <Row style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingTop: 12, paddingBottom: insets.bottom + 12, gap: 12, alignItems: 'center', backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line }}>
          <View style={[{ flex: 1 }, start]}>
            <Txt variant="tiny">{price ? `${t(S.offers.from)} · ${t(S.offers.perPerson)}` : t(S.trip.price)}</Txt>
            <Txt numberOfLines={1} style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 30 }} color={colors.text}>
              {price ?? t(S.offers.onRequest)}
            </Txt>
          </View>
          {agency.whatsapp ? <Button label={t(S.offers.whatsapp)} kind="outline" onPress={whatsapp} /> : null}
          <Button label={t(S.trip.book)} icon="calendar" onPress={() => book()} />
        </Row>
      ) : null}
    </View>
  );
}

function Fact({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: 12, padding: 12, gap: 6, alignItems: 'center' }}>
      <Icon name={icon} size={22} color={colors.ochre} />
      <Txt variant="tiny">{label}</Txt>
      <Txt variant="heading" numberOfLines={2} style={{ fontSize: 14, lineHeight: 20, textAlign: 'center' }}>
        {value}
      </Txt>
    </View>
  );
}

function CheckList({ title, items, good }: { title: string; items: string[]; good?: boolean }) {
  return (
    <View style={{ gap: 10 }}>
      <SectionTitle>{title}</SectionTitle>
      <View style={{ gap: 9 }}>
        {items.map((x, i) => (
          <Row key={`${x}-${i}`} style={{ gap: 10, alignItems: 'flex-start' }}>
            <View style={{ width: 22, height: 22, borderRadius: 11, marginTop: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: good ? 'rgba(126,176,120,.18)' : 'rgba(168,151,138,.16)' }}>
              <Icon name={good ? 'check' : 'close'} size={13} color={good ? '#8FC587' : colors.muted} strokeWidth={2.4} />
            </View>
            <Txt variant="small" color={good ? colors.text : colors.textSoft} style={{ flex: 1, lineHeight: 22 }}>
              {x}
            </Txt>
          </Row>
        ))}
      </View>
    </View>
  );
}

function InfoLine({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  const { start } = useI18n();
  return (
    <Row style={{ gap: 12, alignItems: 'flex-start' }}>
      <Icon name={icon} size={22} color={colors.ochre} />
      <View style={[{ flex: 1, gap: 2 }, start]}>
        <Txt variant="heading" style={{ fontSize: 15 }}>
          {title}
        </Txt>
        <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 22 }}>
          {text}
        </Txt>
      </View>
    </Row>
  );
}
