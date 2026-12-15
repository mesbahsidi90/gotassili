import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { card, Pill, Row, Txt } from '@/components/kit';
import { CULTURE, SITES } from '@/data/sites';
import { usePassport } from '@/passport';
import { alignStart, colors, fonts } from '@/theme';

export default function Culture() {
  const { stamps } = usePassport();
  const count = SITES.filter((s) => stamps[s.id]).length;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.sand }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 28 }}>
        <View style={alignStart}>
          <Txt variant="display" style={{ fontSize: 26 }}>
            ثقافة حيّة
          </Txt>
          <Txt variant="small">«تاسيلي ناجر» تعني هضبة الأنهار، وهي أرض طوارق كل أجّر.</Txt>
        </View>

        {/* Passport */}
        <View style={{ backgroundColor: colors.night, borderRadius: 20, padding: 18, gap: 12 }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <Txt variant="title" color={colors.cream} style={{ fontSize: 18 }}>
              جواز التاسيلي
            </Txt>
            <Txt variant="heading" color="#F2D9B0" style={{ fontSize: 14 }}>
              {count} / {SITES.length}
            </Txt>
          </Row>
          <Txt variant="small" color="#C9CFDC" style={{ fontSize: 12 }}>
            افتح جولة أي موقع لتحصل على ختمه.
          </Txt>
          <Row style={{ flexWrap: 'wrap', rowGap: 14 }}>
            {SITES.map((s) => {
              const got = !!stamps[s.id];
              return (
                <View key={s.id} style={{ width: '33.33%', alignItems: 'center', gap: 6 }}>
                  <View
                    accessibilityLabel={got ? `ختم ${s.name}` : `${s.name}: لم يُختم بعد`}
                    style={{ width: 66, height: 66, borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: got ? '#F2D9B0' : '#5A6683', backgroundColor: got ? colors.clay : 'transparent', alignItems: 'center', justifyContent: 'center', padding: 4 }}>
                    <Txt variant="tiny" color={got ? colors.cream : '#8D97AF'} style={{ fontFamily: fonts.display, fontSize: got ? 12 : 18, lineHeight: got ? 15 : 24, textAlign: 'center', writingDirection: 'rtl' }}>
                      {got ? s.stamp : '؟'}
                    </Txt>
                  </View>
                  <Txt variant="tiny" color={colors.sandDeep} style={{ textAlign: 'center' }}>
                    {s.name}
                  </Txt>
                </View>
              );
            })}
          </Row>
        </View>

        {CULTURE.map((c) => (
          <View key={c.title} style={[card, { gap: 6, padding: 16 }]}>
            <Row style={{ gap: 8, alignItems: 'center' }}>
              <Txt variant="heading">{c.title}</Txt>
              {c.unesco ? <Pill label="تراث اليونسكو" tone="night" /> : null}
            </Row>
            <Txt variant="small" color={colors.inkSoft} style={{ lineHeight: 23 }}>
              {c.text}
            </Txt>
          </View>
        ))}

        <View style={[card, { gap: 10, padding: 16 }]}>
          <Txt variant="heading">كلمات بالتماهق</Txt>
          <Txt variant="small" style={{ fontSize: 12 }}>
            تُضاف بالتعاون مع رواة من جانت، مع النطق الصوتي.
          </Txt>
          <Row style={{ flexWrap: 'wrap', gap: 8 }}>
            {['مرحبًا', 'شكرًا', 'الماء', 'الجبل'].map((w) => (
              <View key={w} style={{ width: '48%', flexGrow: 1, backgroundColor: colors.sand, borderRadius: 12, padding: 10 }}>
                <Txt variant="small" color={colors.ink}>
                  [كلمة] — {w}
                </Txt>
              </View>
            ))}
          </Row>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
