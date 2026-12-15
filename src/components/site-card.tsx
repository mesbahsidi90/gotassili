import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Icon, Pill, Row, Txt } from '@/components/kit';
import type { Site } from '@/data/sites';
import { usePassport } from '@/passport';
import { alignStart, colors } from '@/theme';

/** A site in a list: thumbnail cropped from its 360 image, name, place and tags. */
export function SiteCard({ site }: { site: Site }) {
  const { stamps } = usePassport();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={site.name}
      onPress={() => router.push({ pathname: '/site/[id]', params: { id: site.id } })}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <Row style={{ backgroundColor: colors.card, borderRadius: 18, padding: 10, gap: 12, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.line }}>
        <Image source={site.pano} contentFit="cover" contentPosition="center" style={{ width: 92, height: 68, borderRadius: 12 }} />
        <View style={[{ flex: 1, gap: 3 }, alignStart]}>
          <Txt variant="heading">{site.name}</Txt>
          <Txt variant="small" style={{ fontSize: 12, lineHeight: 18 }}>
            {site.place}
          </Txt>
          <Row style={{ gap: 6, flexWrap: 'wrap' }}>
            <Pill label={site.tag} />
            <Pill label="⁦360°⁩" tone="night" />
            {stamps[site.id] ? <Pill label="تمت الزيارة" tone="green" /> : null}
          </Row>
        </View>
        <Icon name="chevron" size={18} color={colors.muted} />
      </Row>
    </Pressable>
  );
}
