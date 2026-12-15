import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Icon, Row, Txt } from '@/components/kit';
import { SiteCard } from '@/components/site-card';
import { CATEGORIES, SITES, TIPS } from '@/data/sites';
import { alignStart, colors } from '@/theme';

export default function Home() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]['id']>('all');
  const shown = SITES.filter((s) => cat === 'all' || s.category === cat);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.sand }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 22, paddingBottom: 32 }}>
        <View style={alignStart}>
          <Txt variant="display">روح التاسيلي</Txt>
          <Txt variant="small">تاسيلي ناجر · جانت، الجزائر</Txt>
        </View>

        {/* Hero */}
        <View style={{ borderRadius: 24, overflow: 'hidden', height: 240, backgroundColor: colors.night }}>
          <Svg width="100%" height="100%" viewBox="0 0 350 240" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute' }}>
            <Rect width="350" height="240" fill={colors.night} />
            {[[60, 40], [120, 24], [200, 50], [280, 30], [320, 70], [160, 80], [30, 90]].map(([x, y]) => (
              <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.3} fill={colors.cream} />
            ))}
            <Circle cx="90" cy="96" r="22" fill="#F2D9B0" />
            <Path d="M0 160 L30 160 L42 118 L70 112 L84 160 L150 160 L164 128 L200 124 L214 160 L260 160 L276 108 L312 104 L326 160 L350 160 L350 240 L0 240Z" fill="#3B2A2E" />
            <Path d="M0 194 Q90 176 180 194 T350 190 L350 240 L0 240Z" fill="#5A3A2E" />
          </Svg>
          <View style={[{ flex: 1, justifyContent: 'flex-end', padding: 18, gap: 8 }, alignStart]}>
            <Txt variant="title" color={colors.cream} style={{ fontSize: 23, lineHeight: 34 }}>
              متحف مفتوح تحت السماء
            </Txt>
            <Txt variant="small" color={colors.sandDeep}>
              آلاف الرسوم والنقوش الصخرية، مسجّلة في قائمة اليونسكو للتراث العالمي.
            </Txt>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/tour/[id]', params: { id: SITES[0].id } })}
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, marginTop: 4 })}>
              <Row style={{ backgroundColor: colors.cream, height: 44, paddingHorizontal: 18, borderRadius: 999, alignItems: 'center', gap: 8 }}>
                <Icon name="globe" size={18} />
                <Txt variant="button" color={colors.ink}>
                  ابدأ جولة ⁦360°⁩
                </Txt>
              </Row>
            </Pressable>
          </View>
        </View>

        {/* Sites */}
        <View style={{ gap: 12 }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Txt variant="title">اكتشف المواقع</Txt>
            <Txt variant="tiny">{SITES.length} مواقع</Txt>
          </Row>
          <Row style={{ gap: 8, flexWrap: 'wrap' }}>
            {CATEGORIES.map((c) => {
              const on = c.id === cat;
              return (
                <Pressable
                  key={c.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => setCat(c.id)}
                  style={{ height: 38, paddingHorizontal: 14, borderRadius: 999, justifyContent: 'center', borderWidth: 1, borderColor: colors.lineStrong, backgroundColor: on ? colors.ink : colors.card }}>
                  <Txt variant="small" color={on ? colors.cream : colors.ink} style={{ fontFamily: 'IBMPlexSansArabic_500Medium' }}>
                    {c.label}
                  </Txt>
                </Pressable>
              );
            })}
          </Row>
          {shown.map((s) => (
            <SiteCard key={s.id} site={s} />
          ))}
        </View>

        {/* Before you go */}
        <View style={{ backgroundColor: colors.ink, borderRadius: 20, padding: 18, gap: 12 }}>
          <Txt variant="title" color={colors.cream} style={{ fontSize: 18 }}>
            قبل رحلتك
          </Txt>
          {TIPS.map((t, i) => (
            <Row key={t.title} style={{ gap: 10, alignItems: 'flex-start' }}>
              <View style={{ width: 24, height: 24, borderRadius: 999, backgroundColor: colors.clay, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
                <Txt variant="tiny" color={colors.cream} style={{ textAlign: 'center' }}>
                  {i + 1}
                </Txt>
              </View>
              <Txt variant="small" color={colors.sandDeep} style={{ flex: 1 }}>
                <Txt variant="small" color={colors.cream} style={{ fontFamily: 'IBMPlexSansArabic_700Bold' }}>
                  {t.title}
                </Txt>{' '}
                {t.text}
              </Txt>
            </Row>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
