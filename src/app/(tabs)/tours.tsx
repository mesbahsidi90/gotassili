import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Row, Txt } from '@/components/kit';
import { SITES } from '@/data/sites';
import { usePassport } from '@/passport';
import { alignStart, colors } from '@/theme';

export default function Tours() {
  const { stamps } = usePassport();
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.sand }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 28 }}>
        <View style={alignStart}>
          <Txt variant="display" style={{ fontSize: 26 }}>
            جولات ⁦360°⁩
          </Txt>
          <Txt variant="small">قف وسط المكان من هاتفك. اسحب للدوران واضغط النقاط المضيئة لتعرف أكثر.</Txt>
        </View>
        <Row style={{ flexWrap: 'wrap', gap: 12 }}>
          {SITES.map((s) => (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              accessibilityLabel={`جولة 360 في ${s.name}`}
              onPress={() => router.push({ pathname: '/tour/[id]', params: { id: s.id } })}
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, width: '48%', flexGrow: 1, backgroundColor: colors.card, borderRadius: 18, overflow: 'hidden' })}>
              <Image source={s.pano} contentFit="cover" contentPosition="center" style={{ width: '100%', height: 110 }} />
              <View style={[{ padding: 12, gap: 2 }, alignStart]}>
                <Txt variant="heading" style={{ fontSize: 15 }}>
                  {s.name}
                </Txt>
                <Txt variant="tiny">
                  {s.hotspots.length} نقاط تفاعلية · {stamps[s.id] ? 'تمت الزيارة' : 'جديدة'}
                </Txt>
              </View>
            </Pressable>
          ))}
        </Row>
      </ScrollView>
    </SafeAreaView>
  );
}
