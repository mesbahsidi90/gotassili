import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Pill, Row, Txt } from '@/components/kit';
import type { Site } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { usePassport } from '@/passport';
import { colors } from '@/theme';

/** A site in the list: picture cropped from its 360 image, then name, place and tags. */
export function SiteCard({ site }: { site: Site }) {
  const { t, start } = useI18n();
  const { stamps } = usePassport();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(site.name)}
      onPress={() => router.push({ pathname: '/site/[id]', params: { id: site.id } })}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <Row style={{ backgroundColor: colors.surface, borderRadius: 6, overflow: 'hidden', alignItems: 'stretch' }}>
        <Image source={site.pano} contentFit="cover" contentPosition="center" style={{ width: 112, minHeight: 112 }} />
        <View style={[{ flex: 1, gap: 4, padding: 14, justifyContent: 'center' }, start]}>
          <Txt variant="display" style={{ fontSize: 22, lineHeight: 32 }}>
            {t(site.name)}
          </Txt>
          <Txt variant="small" style={{ fontSize: 12, lineHeight: 18 }}>
            {t(site.place)}
          </Txt>
          <Row style={{ gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
            <Pill label={t(site.tag)} />
            <Pill label={'⁦360°⁩'} tone="plain" />
            {stamps[site.id] ? <Pill label={t(S.experiences.visited)} tone="green" /> : null}
          </Row>
        </View>
      </Row>
    </Pressable>
  );
}
