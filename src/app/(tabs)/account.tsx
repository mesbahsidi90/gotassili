import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAccount } from '@/account';
import { GoogleButton } from '@/components/google-button';
import { HubHeader, NextCard, SideScroll } from '@/components/hub';
import { Icon, Row, SectionTitle, Txt, type IconName } from '@/components/kit';
import { PassportCard } from '@/components/passport-card';
import { TabIcon } from '@/components/tab-icons';
import { Fade } from '@/components/fade';
import { CONTACT_KEY, type Contact } from '@/contact';
import { useContent } from '@/content';
import { PHOTOS, type PhotoKey } from '@/data/photos';
import { S } from '@/data/strings';
import { useFavorites } from '@/favorites';
import { useI18n } from '@/i18n';
import { usePassport } from '@/passport';
import { colors, fonts } from '@/theme';

/**
 * My account: what the visitor has gathered, all kept on the phone (no sign-in):
 * the name used for bookings, the passport stamps, the favorite sites, and the settings.
 */
export default function Account() {
  const { t, start } = useI18n();
  const { sites } = useContent();
  const { stamps } = usePassport();
  const { favorites } = useFavorites();
  const [me, setMe] = useState<Contact>({});
  const { user, signOut } = useAccount();
  const [leaving, setLeaving] = useState(false);

  // read again each time the tab opens, so a request sent meanwhile shows its name here
  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem(CONTACT_KEY)
        .then((raw) => setMe(raw ? (JSON.parse(raw) as Contact) : {}))
        .catch(() => {});
    }, []),
  );

  const stampCount = sites.filter((s) => stamps[s.id]).length;
  const favSites = sites.filter((s) => favorites.includes(s.id));
  const name = user?.name || me.name?.trim();
  const initial = name ? [...name][0].toUpperCase() : null;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 20, gap: 18, paddingBottom: 32 }}>
        <HubHeader icon="traveler" eyebrow={user ? user.email : t(S.hub.account.eyebrow)} title={t(S.hub.account.title)} />

        <View style={{ backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 18, gap: 16 }}>
          <Row style={{ gap: 14, alignItems: 'center' }}>
            <View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: colors.sandBtn, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {user?.photo ? (
                <Image source={{ uri: user.photo }} contentFit="cover" style={{ width: 62, height: 62 }} />
              ) : initial ? (
                <Txt style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 38 }} color={colors.ink}>
                  {initial}
                </Txt>
              ) : (
                <TabIcon name="traveler" size={40} color={colors.ink} />
              )}
            </View>
            <View style={[{ flex: 1 }, start]}>
              <Txt variant="title">{name || t(S.hub.account.guest)}</Txt>
              <Txt variant="small" color={user ? colors.ochre : colors.muted}>
                {user ? `✓ ${t(S.signin.synced)}` : me.contact?.trim() || t(S.hub.account.guestHint)}
              </Txt>
            </View>
          </Row>
          <Row style={{ gap: 10 }}>
            <Stat value={`${stampCount}/${sites.length}`} label={t(S.hub.account.stamps)} />
            <Stat value={`${favSites.length}`} label={t(S.hub.account.favorites)} />
          </Row>
          {user ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (!leaving) return setLeaving(true);
                setLeaving(false);
                signOut().catch(() => {});
              }}
              hitSlop={8}
              style={[{ alignSelf: 'flex-start' }, start]}>
              <Txt variant="small" color={leaving ? colors.ochre : colors.muted} style={{ textDecorationLine: 'underline' }}>
                {leaving ? `${t(S.signin.out)}? ${t(S.signin.outHint)}` : t(S.signin.out)}
              </Txt>
            </Pressable>
          ) : (
            <View style={{ gap: 10 }}>
              <Txt variant="small" color={colors.textSoft} style={start}>
                {t(S.signin.why)}
              </Txt>
              <GoogleButton />
            </View>
          )}
        </View>

        <SectionTitle>{`♥ ${t(S.hub.account.favorites)}`}</SectionTitle>
        {favSites.length === 0 ? (
          <Txt variant="small" color={colors.muted} style={start}>
            {t(S.hub.account.noFavorites)}
          </Txt>
        ) : (
          <SideScroll gap={12}>
            {favSites.map((s) => (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                accessibilityLabel={t(s.name)}
                onPress={() => router.push({ pathname: '/site/[id]', params: { id: s.id } })}
                style={({ pressed }) => ({ width: 150, height: 110, borderRadius: 10, overflow: 'hidden', backgroundColor: colors.surface, opacity: pressed ? 0.85 : 1 })}>
                {PHOTOS[s.id as PhotoKey] ? <Image source={PHOTOS[s.id as PhotoKey].src} contentFit="cover" style={StyleSheet.absoluteFill} /> : null}
                <Fade color="#0D0806" max={0.85} style={{ height: 70 }} />
                <View style={[{ position: 'absolute', left: 10, right: 10, bottom: 8 }, start]}>
                  <Txt variant="heading" color="#fff" numberOfLines={1} style={{ fontSize: 15 }}>
                    {t(s.name)}
                  </Txt>
                </View>
              </Pressable>
            ))}
          </SideScroll>
        )}

        <PassportCard />

        <View style={{ gap: 10 }}>
          <LinkRow icon="calendar" title={t(S.myRequests.title)} hint={t(S.myRequests.hint)} onPress={() => router.push('/requests')} />
          <LinkRow icon="route" title={t(S.hub.account.planner)} hint={t(S.hub.account.plannerHint)} onPress={() => router.push('/planner')} />
          <LinkRow icon="info" title={t(S.hub.account.settings)} hint={t(S.hub.account.settingsHint)} onPress={() => router.push('/settings')} />
          <LinkRow icon="replay" title={t(S.hub.account.tour)} hint={t(S.hub.account.tourHint)} onPress={() => router.push({ pathname: '/welcome', params: { start: 'howto' } })} />
        </View>

        <NextCard icon="camel" kind="sand" title={t(S.hub.next.trips)} hint={t(S.hub.next.tripsHint)} to="/trips" />
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, borderRadius: 10, paddingVertical: 10, alignItems: 'center', gap: 2 }}>
      <Txt style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 32 }} color={colors.ochre}>
        {value}
      </Txt>
      <Txt variant="tiny">{label}</Txt>
    </View>
  );
}

function LinkRow({ icon, title, hint, onPress }: { icon: IconName; title: string; hint: string; onPress: () => void }) {
  const { start, rtl } = useI18n();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <Row style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 16, gap: 14, alignItems: 'center' }}>
        <Icon name={icon} size={26} color={colors.ochre} strokeWidth={1.5} />
        <View style={[{ flex: 1 }, start]}>
          <Txt variant="heading">{title}</Txt>
          <Txt variant="small" color={colors.muted}>
            {hint}
          </Txt>
        </View>
        <Icon name={rtl ? 'forward' : 'back'} size={18} color={colors.muted} />
      </Row>
    </Pressable>
  );
}
