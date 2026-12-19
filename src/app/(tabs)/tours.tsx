import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Chips, HubHeader, NextCard, Segments } from '@/components/hub';
import { Icon, Row, Txt } from '@/components/kit';
import { PassportCard } from '@/components/passport-card';
import { PhotoPill, PhotoSlide } from '@/components/photo-slide';
import { SiteMap } from '@/components/site-map';
import { useContent } from '@/content';
import { PHOTOS, type PhotoKey } from '@/data/photos';
import { tourScenes } from '@/data/scenes';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { useFavorites } from '@/favorites';
import { usePassport } from '@/passport';
import { colors } from '@/theme';

/** 360 Tours: the sites as virtual tours (as a list or on the map), live guided tours and the passport. */
export default function Tours() {
  const { t, rtl, start } = useI18n();
  const { sites } = useContent();
  const { stamps } = usePassport();
  const { favorites } = useFavorites();
  const [view, setView] = useState<'list' | 'map'>('list');
  const [filter, setFilter] = useState('all');
  // one chip per kind of site (rock art, dunes…), as the sites' tags say
  const kinds = [...new Map(sites.map((s) => [s.tag.ar, s.tag])).values()];
  const shown = sites.filter((s) => (filter === 'all' ? true : filter === 'fav' ? favorites.includes(s.id) : s.tag.ar === filter));
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 20, gap: 16, paddingBottom: 32 }}>
        <HubHeader icon="archer" eyebrow={t(S.hub.tours.eyebrow)} title={t(S.hub.tours.title)} intro={t(S.hub.tours.intro)} />

        <Segments
          value={view}
          onChange={setView}
          options={[
            { id: 'list', label: t(S.hub.tours.list) },
            { id: 'map', label: t(S.hub.tours.map) },
          ]}
        />

        {view === 'map' ? (
          <SiteMap />
        ) : (
          <View style={{ gap: 14 }}>
            <Chips
              value={filter}
              onChange={setFilter}
              options={[{ id: 'all', label: t(S.hub.tours.all) }, { id: 'fav', label: t(S.hub.tours.favorites) }, ...kinds.map((k) => ({ id: k.ar, label: t(k) }))]}
            />
            {filter === 'fav' && shown.length === 0 ? (
              <Txt variant="small" color={colors.muted}>
                {t(S.hub.tours.noFavorites)}
              </Txt>
            ) : null}
            {shown.map((s) => {
              const n = tourScenes(s).length;
              const photo = PHOTOS[s.id as PhotoKey];
              return (
                <PhotoSlide
                  key={s.id}
                  photo={photo ?? { src: s.pano, author: '', file: '', license: '', page: '', caption: s.name }}
                  title={t(s.name)}
                  subtitle={t(s.place)}
                  height={210}
                  onPress={() => router.push({ pathname: '/site/[id]', params: { id: s.id } })}
                  tags={
                    <>
                      <PhotoPill label={`⁦360°⁩ · ${n}`} tone="ochre" />
                      {favorites.includes(s.id) ? <PhotoPill label="♥" tone="ochre" /> : null}
                      <PhotoPill label={t(s.tag)} />
                      {stamps[s.id] ? <PhotoPill label={t(S.experiences.visited)} tone="green" /> : null}
                    </>
                  }
                />
              );
            })}
          </View>
        )}

        <Pressable accessibilityRole="button" onPress={() => router.push('/live')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <Row style={{ borderWidth: 1.5, borderColor: colors.sandBtn, borderRadius: 10, padding: 16, gap: 14, alignItems: 'center' }}>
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

        <PassportCard />

        <NextCard icon="camel" kind="sand" title={t(S.hub.next.trips)} hint={t(S.hub.next.tripsHint)} to="/trips" />
      </ScrollView>
    </SafeAreaView>
  );
}
