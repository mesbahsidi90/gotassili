import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { card, Row, Txt } from '@/components/kit';
import type { Photo } from '@/data/photos';
import { useI18n } from '@/i18n';
import { colors, fonts } from '@/theme';

type Props = {
  photo: Photo;
  title: string;
  subtitle?: string;
  /** pills drawn over the photo */
  tags?: ReactNode;
  /** text under the photo */
  children?: ReactNode;
  onPress?: () => void;
  height?: number;
};

/** Fades the bottom of the photo into dark so the title reads on any picture. */
const SHADE = [0, 0.12, 0.3, 0.5, 0.68, 0.8];

/**
 * A slide made of a real photo, its title over the bottom of the picture, and optional text below.
 * The photographer stays credited in small type on the picture (the full list is in Settings).
 */
export function PhotoSlide({ photo, title, subtitle, tags, children, onPress, height = 200 }: Props) {
  const { start } = useI18n();
  const body = (
    <View style={[card, { padding: 0, overflow: 'hidden', flex: 1 }]}>
      <View style={{ height }}>
        <Image source={photo.src} contentFit="cover" transition={250} style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors />
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: height * 0.62 }}>
          {SHADE.map((o, i) => (
            <View key={i} style={{ flex: 1, backgroundColor: `rgba(20,12,8,${o})` }} />
          ))}
        </View>
        {tags ? <Row style={{ position: 'absolute', top: 10, left: 10, right: 10, flexWrap: 'wrap', gap: 6 }}>{tags}</Row> : null}
        <View style={[{ position: 'absolute', left: 14, right: 14, bottom: 16 }, start]}>
          <Txt style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 34, color: '#FFF6EC' }}>{title}</Txt>
          {subtitle ? (
            <Txt variant="tiny" color="#EADBC8">
              {subtitle}
            </Txt>
          ) : null}
        </View>
        {photo.author ? (
        <Txt
          numberOfLines={1}
          style={{ position: 'absolute', bottom: 3, end: 8, fontSize: 9, lineHeight: 12, color: 'rgba(255,255,255,.7)', maxWidth: '60%', writingDirection: 'ltr' }}>
          © {photo.author}
        </Txt>
        ) : null}
      </View>
      {children ? <View style={[{ padding: 14, gap: 6, flex: 1 }, start]}>{children}</View> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.88 : 1 })}>
      {body}
    </Pressable>
  );
}

/** A dark pill readable over a photo. */
export function PhotoPill({ label, tone = 'dark' }: { label: string; tone?: 'dark' | 'ochre' | 'green' }) {
  const bg = tone === 'ochre' ? colors.ochre : tone === 'green' ? '#3F7A4A' : 'rgba(20,12,8,.62)';
  return (
    <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 }}>
      <Txt variant="tiny" color="#FFF6EC" style={{ fontSize: 11, lineHeight: 16 }}>
        {label}
      </Txt>
    </View>
  );
}
