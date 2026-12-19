import { router, type Href } from 'expo-router';
import { useRef, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Icon, Row, Txt } from '@/components/kit';
import { TabIcon, type TabIconName } from '@/components/tab-icons';
import { useI18n } from '@/i18n';
import { colors, fonts } from '@/theme';

/**
 * Head of one of the four sections: its rock-art figure, a line on what it is for, the title,
 * and a short intro. The same figure is on its tab, so every section is recognised at a glance.
 */
export function HubHeader({ icon, eyebrow, title, intro, side }: { icon: TabIconName; eyebrow: string; title: string; intro?: string; side?: ReactNode }) {
  const { start, row } = useI18n();
  return (
    <View style={{ gap: 10 }}>
      <Row style={{ alignItems: 'flex-start', gap: 14 }}>
        <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(224,138,87,.14)', borderWidth: 1, borderColor: 'rgba(224,138,87,.35)', alignItems: 'center', justifyContent: 'center' }}>
          <TabIcon name={icon} size={38} color={colors.ochre} />
        </View>
        <View style={[{ flex: 1, gap: 2 }, start]}>
          <Txt variant="small" color={colors.ochre} style={{ fontFamily: fonts.bodySemi }}>
            {eyebrow}
          </Txt>
          <Txt variant="hero" style={{ fontSize: 32, lineHeight: 44 }}>
            {title}
          </Txt>
        </View>
        {side}
      </Row>
      {intro ? (
        <Txt variant="body" color={colors.textSoft} style={start}>
          {intro}
        </Txt>
      ) : null}
      <View style={[row, { gap: 6, alignItems: 'center' }]}>
        <View style={{ width: 72, height: 4, backgroundColor: colors.ochre }} />
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.ochre }} />
      </View>
    </View>
  );
}

/** A wide card that leads to the next step of the journey (another section or page). */
export function NextCard({ icon, title, hint, to, kind = 'outline' }: { icon: TabIconName; title: string; hint?: string; to: Href; kind?: 'sand' | 'outline' }) {
  const { start, rtl } = useI18n();
  const sand = kind === 'sand';
  const ink = sand ? colors.ink : colors.text;
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(to)} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <Row style={{ backgroundColor: sand ? colors.sandBtn : colors.surface, borderWidth: sand ? 0 : 1.5, borderColor: colors.sandBtn, borderRadius: 10, padding: 16, gap: 14, alignItems: 'center' }}>
        <TabIcon name={icon} size={36} color={sand ? colors.ink : colors.ochre} />
        <View style={[{ flex: 1 }, start]}>
          <Txt variant="heading" color={ink}>
            {title}
          </Txt>
          {hint ? (
            <Txt variant="small" color={sand ? '#5A4535' : colors.muted}>
              {hint}
            </Txt>
          ) : null}
        </View>
        <Icon name={rtl ? 'forward' : 'back'} size={20} color={ink} />
      </Row>
    </Pressable>
  );
}

/** Two or three choices side by side, like "Sites | Map". */
export function Segments<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  const { row } = useI18n();
  return (
    <View accessibilityRole="tablist" style={[row, { backgroundColor: colors.surface, borderRadius: 10, padding: 4, gap: 4 }]}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.id)}
            style={{ flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: 'center', backgroundColor: on ? colors.sandBtn : 'transparent' }}>
            <Txt variant="heading" style={{ fontSize: 14, lineHeight: 20 }} color={on ? colors.ink : colors.textSoft}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A row of filter chips that scrolls sideways; one is chosen at a time. */
export function Chips<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <SideScroll gap={8}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.id)}
            style={({ pressed }) => ({ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: on ? colors.ochre : colors.line, backgroundColor: on ? 'rgba(224,138,87,.16)' : 'transparent', opacity: pressed ? 0.75 : 1 })}>
            <Txt variant="small" color={on ? colors.ochre : colors.textSoft} style={{ fontFamily: fonts.bodySemi }}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </SideScroll>
  );
}

/**
 * A sideways list that starts at its first item in either reading direction: in Arabic the items
 * run from the right, so the list opens scrolled to its right end.
 */
export function SideScroll({ gap, children }: { gap: number; children: ReactNode }) {
  const { row, rtl } = useI18n();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  return (
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      onContentSizeChange={() => rtl && ref.current?.scrollToEnd({ animated: false })}
      style={{ flexGrow: 0, flexShrink: 0 }}
      contentContainerStyle={[row, { gap, alignItems: 'flex-start' }]}>
      {children}
    </ScrollView>
  );
}
