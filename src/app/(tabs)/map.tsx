import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { card, Row, Txt } from '@/components/kit';
import { SITES } from '@/data/sites';
import { alignStart, colors } from '@/theme';

/**
 * Illustrative map (not to scale). Version 2 replaces it with an offline MapLibre map,
 * which needs a development build rather than Expo Go.
 */
export default function MapScreen() {
  const [selId, setSelId] = useState(SITES[0].id);
  const sel = SITES.find((s) => s.id === selId) ?? SITES[0];

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.sand }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 28 }}>
        <View style={alignStart}>
          <Txt variant="display" style={{ fontSize: 26 }}>
            الخريطة
          </Txt>
          <Txt variant="small">خريطة توضيحية · ليست بمقياس</Txt>
        </View>

        <View style={{ height: 440, borderRadius: 22, overflow: 'hidden', backgroundColor: '#EAD9BE' }}>
          <Svg width="100%" height="100%" viewBox="0 0 350 440" preserveAspectRatio="none" style={{ position: 'absolute' }}>
            <Rect width="350" height="440" fill="#EAD9BE" />
            <Path d="M40 40 C120 20 240 50 300 120 C330 170 300 230 250 250 C200 270 120 250 80 200 C40 160 10 90 40 40Z" fill="#D9BC96" />
            <Path d="M70 70 C140 60 220 90 260 140 C280 180 250 215 210 225 C160 235 110 210 90 170 C70 130 50 95 70 70Z" fill="#C9A47A" />
            <Path d="M20 340 Q80 320 140 345 T270 340 T350 355 L350 440 L0 440 L0 350Z" fill="#E8C690" />
            <Path d="M30 120 C90 150 120 200 170 230 C210 255 230 300 260 330" stroke="#B89770" strokeWidth={2} fill="none" strokeDasharray="4 5" />
          </Svg>
          <View style={{ position: 'absolute', left: '61%', top: '71%', flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 11, height: 11, borderRadius: 3, backgroundColor: colors.ink, borderWidth: 2, borderColor: colors.card }} />
            <Txt variant="tiny" color={colors.ink} style={{ fontFamily: 'IBMPlexSansArabic_700Bold', fontSize: 12 }}>
              جانت
            </Txt>
          </View>
          {SITES.map((s) => {
            const on = s.id === selId;
            const size = on ? 40 : 30;
            return (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                accessibilityLabel={s.name}
                onPress={() => setSelId(s.id)}
                hitSlop={8}
                style={{ position: 'absolute', left: `${s.map.x}%`, top: `${s.map.y}%`, width: 44, height: 48, marginLeft: -22, marginTop: -48, alignItems: 'center', justifyContent: 'flex-end' }}>
                <Svg width={size} height={size} viewBox="0 0 24 24">
                  <Path d="M12 22s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z" fill={on ? colors.clay : colors.ink} stroke={colors.card} strokeWidth={1.5} />
                  <Circle cx="12" cy="10" r="2.6" fill={colors.card} />
                </Svg>
              </Pressable>
            );
          })}
        </View>

        <Row style={[card, { gap: 12, alignItems: 'center' }]}>
          <View style={[{ flex: 1 }, alignStart]}>
            <Txt variant="heading">{sel.name}</Txt>
            <Txt variant="small" style={{ fontSize: 12 }}>
              {sel.place} · {sel.tag}
            </Txt>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/site/[id]', params: { id: sel.id } })}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, backgroundColor: colors.clay, height: 44, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center' })}>
            <Txt variant="button">عرض الموقع</Txt>
          </Pressable>
        </Row>
      </ScrollView>
    </SafeAreaView>
  );
}
