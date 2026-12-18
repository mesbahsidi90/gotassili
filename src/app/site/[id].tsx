import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { NextCard } from '@/components/hub';
import { Button, card, Icon, Pill, Row, Txt } from '@/components/kit';
import { useSite } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { usePassport } from '@/passport';
import { track } from '@/stats';
import { colors } from '@/theme';

export default function SiteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const site = useSite(id);
  const insets = useSafeAreaInsets();
  const { t, start } = useI18n();
  const { stamps } = usePassport();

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
    { k: S.site.duration, v: site.durationFromDjanet },
    { k: S.site.difficulty, v: site.difficulty },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
      <View style={{ height: 320 }}>
        <Image source={site.pano} contentFit="cover" contentPosition="center" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, backgroundColor: 'rgba(22,16,13,.45)' }} />
        <BackButton style={{ position: 'absolute', top: insets.top + 10 }} />
      </View>

      <View style={{ padding: 22, gap: 18 }}>
        <View style={[{ gap: 2 }, start]}>
          <Row style={{ gap: 6, flexWrap: 'wrap' }}>
            <Pill label={t(site.tag)} />
            {stamps[site.id] ? <Pill label={t(S.experiences.visited)} tone="green" /> : null}
          </Row>
          <Txt variant="hero" style={{ marginTop: 6 }}>
            {t(site.name)}
          </Txt>
          <Txt variant="small">{t(site.place)}</Txt>
          <View style={{ width: 72, height: 4, backgroundColor: colors.text, marginTop: 12 }} />
        </View>

        <Txt variant="body">{t(site.description)}</Txt>

        <Button label={t(S.site.enterTour)} icon="globe" onPress={() => router.push({ pathname: '/tour/[id]', params: { id: site.id } })} />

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
