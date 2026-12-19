import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useI18n } from '@/i18n';
import { colors, fonts } from '@/theme';

type TxtProps = TextProps & { variant?: keyof typeof textStyles; color?: string; style?: StyleProp<TextStyle> };

/** Text aligned to the reading side of the current language. */
export function Txt({ variant = 'body', color, style, ...rest }: TxtProps) {
  const { text } = useI18n();
  return <Text {...rest} style={[text, textStyles[variant], color ? { color } : null, style]} />;
}

const textStyles = StyleSheet.create({
  eyebrow: { fontFamily: fonts.displayLight, fontSize: 26, lineHeight: 38, color: colors.text },
  hero: { fontFamily: fonts.display, fontSize: 40, lineHeight: 56, color: colors.text },
  display: { fontFamily: fonts.display, fontSize: 28, lineHeight: 40, color: colors.text },
  title: { fontFamily: fonts.displayMedium, fontSize: 20, lineHeight: 30, color: colors.text },
  heading: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 25, color: colors.text },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 28, color: colors.textSoft },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 21, color: colors.muted },
  tiny: { fontFamily: fonts.bodySemi, fontSize: 11, lineHeight: 17, color: colors.muted },
  button: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 22, color: colors.ink, letterSpacing: 0.5 },
});

/** A row that starts on the reading side. */
export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { row } = useI18n();
  return <View style={[row, style]}>{children}</View>;
}

/** Page title: a light line, a bold line and a short underline, like a chapter heading. */
export function PageHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  const { start } = useI18n();
  return (
    <View style={[{ gap: 2 }, start]}>
      <Txt variant="eyebrow">{eyebrow}</Txt>
      <Txt variant="hero">{title}</Txt>
      <View style={{ width: 72, height: 4, backgroundColor: colors.text, marginTop: 10 }} />
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Txt variant="title" style={{ marginTop: 8 }}>
      {children}
    </Txt>
  );
}

export function Pill({ label, tone = 'ochre' }: { label: string; tone?: 'ochre' | 'green' | 'plain' }) {
  const t = { ochre: ['rgba(224,138,87,.16)', colors.ochre], green: ['rgba(156,203,156,.14)', colors.green], plain: [colors.surfaceHi, colors.textSoft] }[tone];
  return (
    <View style={{ backgroundColor: t[0], borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2 }}>
      <Txt variant="tiny" color={t[1]}>
        {label}
      </Txt>
    </View>
  );
}

/** Square sand button, the app's main call to action. */
export function Button({ label, onPress, icon, kind = 'sand', style }: { label: string; onPress: () => void; icon?: IconName; kind?: 'sand' | 'outline'; style?: StyleProp<ViewStyle> }) {
  const { row } = useI18n();
  const sand = kind === 'sand';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }, style]}>
      <View style={[row, { minHeight: 54, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: sand ? colors.sandBtn : 'transparent', borderWidth: sand ? 0 : 1.5, borderColor: colors.sandBtn }]}>
        {icon ? <Icon name={icon} size={20} color={sand ? colors.ink : colors.sandBtn} /> : null}
        <Txt variant="button" color={sand ? colors.ink : colors.sandBtn} style={{ textAlign: 'center' }}>
          {label}
        </Txt>
      </View>
    </Pressable>
  );
}

/**
 * Line icons drawn for the app (no icon font, works offline).
 * Tab icons echo the Tassili: a rock-art giraffe, the plateau, sliders, a speech bubble.
 */
const ICONS: Record<string, { d: string; circles?: [number, number, number][] }> = {
  giraffe: { d: 'M3 15.5l1.6-2.4c.5-.7 1.2-1.1 2-1.1h6.6l3.6-7.6M16.8 4.4l2.2-.9 1.8 1.4-2.6.9-3.6 8.1M17.2 4l-.6-1.8M5 14v7M8.4 13.5V21M12.2 13.5V21M15.4 13V21' },
  plateau: { d: 'M2 20h20M3.5 20l2.2-6.5h3l1.6-4.5h4.8l1.6 4.5h2.6L21 20', circles: [[18.5, 5, 1.8]] },
  sliders: { d: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1', circles: [[15, 6, 2], [9, 12, 2], [17, 18, 2]] },
  speech: { d: 'M4 5h16v11h-9l-4.5 4v-4H4zM8 9.5h8M8 12.5h5' },
  globe: { d: 'M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', circles: [[12, 12, 9]] },
  hotspot: { d: 'M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2', circles: [[12, 12, 3], [12, 12, 7]] },
  map: { d: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14' },
  back: { d: 'M9 6l6 6-6 6' },
  forward: { d: 'M15 6l-6 6 6 6' },
  close: { d: 'M6 6l12 12M18 6L6 18' },
  share: { d: 'M8.6 10.7l6.8-3.9M8.6 13.3l6.8 3.9', circles: [[18, 5.5, 2.5], [6, 12, 2.5], [18, 18.5, 2.5]] },
  headphones: { d: 'M4 15v-3a8 8 0 0116 0v3M4 15h3v5H5a1 1 0 01-1-1zM20 15h-3v5h2a1 1 0 001-1z' },
  shield: { d: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' },
  plane: { d: 'M10.5 13.5L21 3M21 3l-6.5 18-4-7.5L3 9.5z' },
  sun: { d: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4', circles: [[12, 12, 4]] },
  guide: { d: 'M5 21c0-4 3-7 7-7s7 3 7 7', circles: [[12, 7, 3.5]] },
  bag: { d: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2' },
  offline: { d: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14' },
  replay: { d: 'M4 12a8 8 0 0114-5.3M20 4v4h-4M20 12a8 8 0 01-14 5.3M4 20v-4h4' },
  passport: { d: 'M6 3h11a1 1 0 011 1v16a1 1 0 01-1 1H6zM9 16.5h6', circles: [[12, 10, 2.6]] },
  info: { d: 'M12 11v6M12 7.5v.5', circles: [[12, 12, 9]] },
  check: { d: 'M5 12.5l4.5 4.5L19 7.5' },
  // rock art periods (timeline)
  buffalo: { d: 'M3 6c1.5 3 4 3.5 6 3M21 6c-1.5 3-4 3.5-6 3M9 9h6l-.8 6L12 18l-2.2-3z' },
  roundhead: { d: 'M12 9.5v7M7.5 12.5L12 11l4.5 1.5M12 16.5L9 21.5M12 16.5l3 5', circles: [[12, 5.5, 3.5]] },
  cow: { d: 'M4 10h13M17 10l2.5-2.5M19.5 7.5l1.5-1.5M19.5 7.5l1.5 1M4 10v4.5h13V10M6 14.5V20M9 14.5V20M14 14.5V20M16.5 14.5V20M4 11l-2 3' },
  horse: { d: 'M4 11.5h11l3.5-5 2.5 1.5-1.5 3V14M4 11.5v3h11v-3M5 14.5L3.5 20M8 14.5L8.5 20M13 14.5L12 20M15 14.5L17 20M18.5 6.5L18 4' },
  camel: { d: 'M3 13.5c1-4 2.5-6 4.5-6s2.5 3 4 3 2-3 4-3 3 2.5 3 5l1.5-5.5 2 .8M3 13.5h15.5M5 13.5V21M8 13.5V21M14 13.5V21M17 13.5V21' },
  calendar: { d: 'M4 6h16v15H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4' },
  bell: { d: 'M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5h4' },
  route: { d: 'M6 19c4-1 3-6 6-7s5-5 5-8', circles: [[6, 19, 2], [17, 4, 2]] },
  vr: { d: 'M5 7h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-4l-2-2.5h-2L9 17H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z', circles: [[8, 12, 1.6], [16, 12, 1.6]] },
  group: { d: 'M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15.5 14.2c2.9.3 5.5 2.6 5.5 5.8', circles: [[9, 8, 3.2], [16.5, 9, 2.5]] },
  phone: { d: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2' },
  ksar: { d: 'M3 21V10l3-2 3 2V7l3-3 3 3v3l3-2 3 2v11zM10 21v-4h4v4M6.5 13h1M16.5 13h1' },
  museum: { d: 'M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18' },
  palm: { d: 'M12 21v-9M12 12c-2-3-5-4-8-3M12 12c2-3 5-4 8-3M12 12c-1-3-1-6 1-8M12 12c-3-1-6 0-7 3M12 12c3-1 6 0 7 3M9 21h6' },
  water: { d: 'M12 3c-3 4-6 7.5-6 11a6 6 0 0 0 12 0c0-3.5-3-7-6-11z' },
  tree: { d: 'M12 21v-3M12 3c-2.5 3-4 7-4 10a4 4 0 0 0 8 0c0-3-1.5-7-4-10z' },
  dune: { d: 'M2 18c3-5 6-7 9-7s5 3 11 7M2 21h20M6 13c2-3 4-4 6-4' },
  bed: { d: 'M3 19V6M3 13h18v6M3 16h18M21 13a3 3 0 0 0-3-3h-7v3', circles: [[7, 10, 1.8]] },
  building: { d: 'M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3' },
};

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color = colors.text, strokeWidth = 1.7 }: { name: IconName; size?: number; color?: string; strokeWidth?: number }) {
  const icon = ICONS[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {icon.circles?.map(([cx, cy, r]) => <Circle key={`${cx}-${cy}-${r}`} cx={cx} cy={cy} r={r} />)}
      <Path d={icon.d} />
    </Svg>
  );
}

export const card: ViewStyle = { backgroundColor: colors.surface, borderRadius: 6, padding: 16 };
