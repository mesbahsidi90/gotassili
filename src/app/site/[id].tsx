import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { card, Icon, Pill, Row, Txt } from '@/components/kit';
import { getSite } from '@/data/sites';
import { usePassport } from '@/passport';
import { alignStart, colors, isRTL } from '@/theme';

export default function SiteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const site = getSite(id);
  const insets = useSafeAreaInsets();
  const { stamps } = usePassport();

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!site) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.sand }}>
        <Txt variant="heading">الموقع غير موجود</Txt>
        <Pressable accessibilityRole="button" onPress={back}>
          <Txt variant="heading" color={colors.clay}>
            رجوع
          </Txt>
        </Pressable>
      </View>
    );
  }

  const facts = [
    { k: 'الموسم الأنسب', v: 'أكتوبر – أبريل' },
    { k: 'مرشد معتمد', v: 'إلزامي' },
    { k: 'المدة من جانت', v: site.durationFromDjanet },
    { k: 'الصعوبة', v: site.difficulty },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.sand }} contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
      <View style={{ height: 300 }}>
        <Image source={site.pano} contentFit="cover" contentPosition="center" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          onPress={back}
          style={{ position: 'absolute', top: insets.top + 10, ...(isRTL ? { start: 16 } : { right: 16 }), width: 44, height: 44, borderRadius: 999, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="back" size={20} />
        </Pressable>
      </View>

      <View style={{ marginTop: -28, backgroundColor: colors.sand, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 22, gap: 16 }}>
        <View style={[{ gap: 4 }, alignStart]}>
          <Row style={{ gap: 6 }}>
            <Pill label={site.tag} />
            <Pill label="جولة ⁦360°⁩" tone="night" />
            {stamps[site.id] ? <Pill label="تمت الزيارة" tone="green" /> : null}
          </Row>
          <Txt variant="display" style={{ fontSize: 30, lineHeight: 42 }}>
            {site.name}
          </Txt>
          <Txt variant="small">{site.place}</Txt>
        </View>

        <Txt variant="body" color="#3B2E25" style={{ lineHeight: 27 }}>
          {site.description}
        </Txt>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/tour/[id]', params: { id: site.id } })}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <Row style={{ backgroundColor: colors.clay, height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Icon name="globe" size={20} color={colors.cream} />
            <Txt variant="button" style={{ fontSize: 16 }}>
              ادخل الجولة ⁦360°⁩
            </Txt>
          </Row>
        </Pressable>

        <Row style={[card, { gap: 12, alignItems: 'center' }]}>
          <View style={{ width: 44, height: 44, borderRadius: 999, backgroundColor: colors.sandDeep, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="headphones" size={20} color={colors.muted} />
          </View>
          <View style={[{ flex: 1 }, alignStart]}>
            <Txt variant="heading" style={{ fontSize: 14 }}>
              الدليل الصوتي
            </Txt>
            <Txt variant="small" style={{ fontSize: 12 }}>
              قريبًا — بعد تسجيل الرواة في جانت
            </Txt>
          </View>
        </Row>

        <Row style={{ flexWrap: 'wrap', gap: 10 }}>
          {facts.map((f) => (
            <View key={f.k} style={[card, { width: '47%', flexGrow: 1, padding: 12 }, alignStart]}>
              <Txt variant="tiny">{f.k}</Txt>
              <Txt variant="heading" style={{ fontSize: 14 }}>
                {f.v}
              </Txt>
            </View>
          ))}
        </Row>

        <View style={{ borderWidth: 1, borderColor: colors.lineStrong, borderRadius: 16, padding: 14, gap: 6 }}>
          <Row style={{ gap: 8, alignItems: 'center' }}>
            <Icon name="shield" size={18} color={colors.clay} />
            <Txt variant="heading" style={{ fontSize: 15 }}>
              احمِ الموقع
            </Txt>
          </Row>
          <Txt variant="small" color={colors.inkSoft}>
            لا تلمس الرسوم ولا ترشّ عليها الماء، لا تأخذ الحجارة، وابقَ على المسارات مع مرشدك.
          </Txt>
        </View>
      </View>
    </ScrollView>
  );
}
