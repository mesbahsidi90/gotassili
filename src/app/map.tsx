import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { BackButton } from '@/components/back-button';
import { Button, card, PageHeader, Txt } from '@/components/kit';
import { useSites } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors, fonts } from '@/theme';

/**
 * Illustrative map (not to scale). A later version replaces it with an offline MapLibre
 * map, which needs a development build rather than Expo Go.
 */
export default function MapScreen() {
  const { t, start } = useI18n();
  const SITES = useSites();
  const [selId, setSelId] = useState(SITES[0].id);
  const sel = SITES.find((s) => s.id === selId) ?? SITES[0];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 16, paddingBottom: 28 }}>
        <PageHeader eyebrow={t(S.map.note)} title={t(S.map.title)} />

        <View style={{ height: 440, borderRadius: 6, overflow: 'hidden', backgroundColor: '#3A2A20', marginTop: 6 }}>
          <Svg width="100%" height="100%" viewBox="0 0 350 440" preserveAspectRatio="none" style={{ position: 'absolute' }}>
            <Rect width="350" height="440" fill="#2C211B" />
            <Path d="M40 40 C120 20 240 50 300 120 C330 170 300 230 250 250 C200 270 120 250 80 200 C40 160 10 90 40 40Z" fill="#3D2E25" />
            <Path d="M70 70 C140 60 220 90 260 140 C280 180 250 215 210 225 C160 235 110 210 90 170 C70 130 50 95 70 70Z" fill="#4B392D" />
            <Path d="M20 340 Q80 320 140 345 T270 340 T350 355 L350 440 L0 440 L0 350Z" fill="#5A4130" />
            <Path d="M30 120 C90 150 120 200 170 230 C210 255 230 300 260 330" stroke="#7A6250" strokeWidth={2} fill="none" strokeDasharray="4 5" />
          </Svg>
          <View style={{ position: 'absolute', left: '61%', top: '71%', flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 11, height: 11, borderRadius: 2, backgroundColor: colors.text }} />
            <Txt color={colors.text} style={{ fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 18 }}>
              {t(S.map.djanet)}
            </Txt>
          </View>
          {SITES.map((s) => {
            const on = s.id === selId;
            const size = on ? 40 : 30;
            return (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                accessibilityLabel={t(s.name)}
                onPress={() => setSelId(s.id)}
                hitSlop={8}
                style={{ position: 'absolute', left: `${s.map.x}%`, top: `${s.map.y}%`, width: 44, height: 48, marginLeft: -22, marginTop: -48, alignItems: 'center', justifyContent: 'flex-end' }}>
                <Svg width={size} height={size} viewBox="0 0 24 24">
                  <Path d="M12 22s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z" fill={on ? colors.ochre : colors.sandBtn} stroke={colors.bg} strokeWidth={1.5} />
                  <Circle cx="12" cy="10" r="2.6" fill={colors.bg} />
                </Svg>
              </Pressable>
            );
          })}
        </View>

        <View style={[card, { gap: 12 }]}>
          <View style={start}>
            <Txt variant="display" style={{ fontSize: 22, lineHeight: 32 }}>
              {t(sel.name)}
            </Txt>
            <Txt variant="small">
              {t(sel.place)} · {t(sel.tag)}
            </Txt>
          </View>
          <Button label={t(S.map.open)} onPress={() => router.push({ pathname: '/site/[id]', params: { id: sel.id } })} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
