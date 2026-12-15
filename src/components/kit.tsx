import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, fonts, row, rtlText } from '@/theme';

type TxtProps = TextProps & { variant?: keyof typeof textStyles; color?: string; style?: StyleProp<TextStyle> };

/** Arabic text: right-to-left, app fonts. */
export function Txt({ variant = 'body', color, style, ...rest }: TxtProps) {
  return <Text {...rest} style={[rtlText, textStyles[variant], color ? { color } : null, style]} />;
}

const textStyles = StyleSheet.create({
  display: { fontFamily: fonts.display, fontSize: 28, lineHeight: 38, color: colors.ink },
  title: { fontFamily: fonts.displayMedium, fontSize: 20, lineHeight: 30, color: colors.ink },
  heading: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 24, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 26, color: colors.inkSoft },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 21, color: colors.muted },
  tiny: { fontFamily: fonts.bodySemi, fontSize: 11, lineHeight: 17, color: colors.muted },
  button: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 22, color: colors.cream },
});

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[row, style]}>{children}</View>;
}

export function Pill({ label, tone = 'clay' }: { label: string; tone?: 'clay' | 'night' | 'green' }) {
  const t = {
    clay: [colors.clayTint, colors.clay],
    night: [colors.nightTint, colors.night],
    green: [colors.greenTint, colors.green],
  }[tone];
  return (
    <View style={{ backgroundColor: t[0], borderRadius: 999, paddingHorizontal: 9, paddingVertical: 2 }}>
      <Txt variant="tiny" color={t[1]}>
        {label}
      </Txt>
    </View>
  );
}

/** Stroke icons drawn in-app (no icon font needed, works offline). */
const ICONS = {
  home: 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  globe: 'M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  culture: 'M4 19V8l8-4 8 4v11M4 19h16M8 19v-7M12 19v-7M16 19v-7',
  back: 'M9 6l6 6-6 6',
  chevron: 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  pin: 'M12 22s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z',
  headphones: 'M4 15v-3a8 8 0 0116 0v3M4 15h3v5H5a1 1 0 01-1-1zM20 15h-3v5h2a1 1 0 001-1z',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color = colors.ink, strokeWidth = 2 }: { name: IconName; size?: number; color?: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {name === 'globe' ? <Circle cx={12} cy={12} r={9} /> : null}
      <Path d={ICONS[name]} />
    </Svg>
  );
}

export const card: ViewStyle = { backgroundColor: colors.card, borderRadius: 18, padding: 14 };
