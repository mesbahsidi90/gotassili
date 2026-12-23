import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { BackButton } from '@/components/back-button';
import { NextCard } from '@/components/hub';
import { Button, card, Icon, Pill, Row, Txt } from '@/components/kit';
import { useSite } from '@/content';
import { PHOTOS, type PhotoKey } from '@/data/photos';
import { tourScenes } from '@/data/scenes';
import { isKnown } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { useFavorites } from '@/favorites';
import { usePassport } from '@/passport';
import { track } from '@/stats';
import { colors, fonts } from '@/theme';
import { isAlive } from '@/viewer/alive-page';

export default function SiteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const site = useSite(id);
  const insets = useSafeAreaInsets();
  const { t, start } = useI18n();
  const { stamps } = usePassport();
  const { isFavorite, toggle } = useFavorites();
  const [more, setMore] = useState(false);

  useEffect(() => {
    if (site) track(`site_${site.id}`);
  }, [site?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!site) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.bg }}>
        <Txt variant="heading">{t(S.site.notFound)}</Txt>
        <Pressable accessibilityRole="button" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
          <Txt variant="heading" color={colors.ochre}>
            {t(S.site.back)}
          </Txt>
        </Pressable>
      </View>
    );
  }

  const facts = [
    { k: S.site.season, v: S.site.seasonValue },
    { k: S.site.guide, v: S.site.guideValue },
    ...(isKnown(site.durationFromDjanet) ? [{ k: S.site.duration, v: site.durationFromDjanet }] : []),
    ...(isKnown(site.difficulty) ? [{ k: S.site.difficulty, v: site.difficulty }] : []),
    ...(site.era ? [{ k: S.site.era, v: site.era }] : []),
  ];
  const n = tourScenes(site).length;
  const scenesLabel = t(n === 1 ? S.site.scenes1 : n === 2 ? S.site.scenes2 : S.site.scenesN).replace('{n}', String(n));
  const liked = isFavorite(site.id);
  const enter = () => router.push({ pathname: '/tour/[id]', params: { id: site.id } });
  const photo = PHOTOS[site.id as PhotoKey];
  const hashtag = (l: Parameters<typeof t>[0]) => `#${t(l).replace(/[\s·()،,]+/g, '_').replace(/^_|_$/g, '')}`;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
      <View style={{ height: 360 }}>
        <Image source={photo?.src ?? site.pano} contentFit="cover" contentPosition="center" transition={250} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(22,16,13,.28)' }} />
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, backgroundColor: 'rgba(22,16,13,.45)' }} />
        <BackButton style={{ position: 'absolute', top: insets.top + 10 }} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(liked ? S.tour.unfavorite : S.tour.favorite)}
          onPress={() => toggle(site.id)}
          hitSlop={6}
          style={({ pressed }) => ({ position: 'absolute', top: insets.top + 10, end: 16, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: liked ? colors.ochre : 'rgba(17,12,10,.6)', opacity: pressed ? 0.75 : 1 })}>
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" fill={liked ? colors.ink : 'none'} stroke={liked ? colors.ink : '#fff'} strokeWidth={1.8} strokeLinejoin="round" />
          </Svg>
        </Pressable>
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }} pointerEvents="box-none">
          <Pressable
            accessibilityRole="button"
            onPress={enter}
            style={({ pressed }) => ({ backgroundColor: colors.sandBtn, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 12, opacity: pressed ? 0.85 : 1, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 12, elevation: 6 })}>
            <Row style={{ alignItems: 'center', gap: 8 }}>
              <Icon name="globe" size={20} color={colors.ink} />
              <Txt variant="button" color={colors.ink}>
                {t(S.site.enterTour)}
              </Txt>
            </Row>
          </Pressable>
        </View>
        <Row style={{ position: 'absolute', bottom: 12, start: 16, end: 16, gap: 8, alignItems: 'center' }}>
          <View style={{ backgroundColor: 'rgba(17,12,10,.7)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Txt variant="tiny" color="#fff">
              {'⁦360°⁩'} · {scenesLabel}
            </Txt>
          </View>
          {photo?.author ? (
            <Txt variant="tiny" color="rgba(255,255,255,.7)" style={{ marginStart: 'auto', fontSize: 9, writingDirection: 'ltr' }}>
              © {photo.author}
            </Txt>
          ) : null}
        </Row>
      </View>

      <View style={{ padding: 22, gap: 18 }}>
        <View style={[{ gap: 2 }, start]}>
          {stamps[site.id] ? (
            <Row>
              <Pill label={t(S.experiences.visited)} tone="green" />
            </Row>
          ) : null}
          <Txt variant="hero" style={{ marginTop: 6 }}>
            {t(site.name)}
          </Txt>
          <Txt variant="small">{t(site.place)}</Txt>
          <View style={{ width: 72, height: 4, backgroundColor: colors.text, marginTop: 12 }} />
        </View>

        <View style={[{ gap: 8 }, start]}>
          <Txt variant="title">{t(S.site.about)}</Txt>
          <Txt variant="body" numberOfLines={more ? undefined : 5}>
            {t(site.description)}
          </Txt>
          <Row style={{ gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
            {[hashtag(site.tag), ...(site.era ? [hashtag(site.era)] : []), hashtag(S.tabs.tours)].map((tag) => (
              <View key={tag} style={{ borderWidth: 1.5, borderColor: colors.ochre, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 8 }}>
                <Txt variant="small" color={colors.text} style={{ fontFamily: fonts.bodySemi }}>
                  {tag}
                </Txt>
              </View>
            ))}
          </Row>
          {t(site.description).length > 220 ? (
            <Pressable accessibilityRole="button" onPress={() => setMore((m) => !m)} hitSlop={8} style={{ marginTop: 4 }}>
              <Txt variant="heading" color={colors.ochre} style={{ fontSize: 15 }}>
                {t(more ? S.site.readLess : S.site.readMore)}
              </Txt>
            </Pressable>
          ) : null}
        </View>

        {isAlive(site.id) ? <NextCard icon="cow" kind="sand" title={t(S.alive.open)} hint={t(S.alive.hint)} to={`/alive/${site.id}`} /> : null}

        <Button label={t(S.site.enterTour)} icon="globe" onPress={enter} />

        <Row style={[card, { gap: 14, alignItems: 'center' }]}>
          <Icon name="headphones" size={26} color={colors.muted} strokeWidth={1.5} />
          <View style={[{ flex: 1 }, start]}>
            <Txt variant="heading" style={{ fontSize: 15 }}>
              {t(S.site.audio)}
            </Txt>
            <Txt variant="small" style={{ fontSize: 12 }}>
              {t(S.site.audioSoon)}
            </Txt>
          </View>
        </Row>

        <Row style={{ flexWrap: 'wrap', gap: 10 }}>
          {facts.map((f) => (
            <View key={f.k.ar} style={[card, { width: '47%', flexGrow: 1, padding: 14 }, start]}>
              <Txt variant="tiny">{t(f.k)}</Txt>
              <Txt variant="heading" style={{ fontSize: 15 }}>
                {t(f.v)}
              </Txt>
            </View>
          ))}
        </Row>

        <View style={{ borderWidth: 1, borderColor: colors.ochre, borderRadius: 6, padding: 16, gap: 6 }}>
          <Row style={{ gap: 10, alignItems: 'center' }}>
            <Icon name="shield" size={22} color={colors.ochre} />
            <Txt variant="heading">{t(S.visit.protect)}</Txt>
          </Row>
          <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 22 }}>
            {t(S.site.protectText)}
          </Txt>
        </View>

        <NextCard icon="camel" kind="sand" title={t(S.hub.next.bookSite)} hint={t(S.hub.next.bookSiteHint)} to="/trips" />
      </View>
    </ScrollView>
  );
}
