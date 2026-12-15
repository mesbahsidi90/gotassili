import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/kit';
import { colors, fonts, isRTL } from '@/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'الرئيسية', icon: 'home' },
  { name: 'map', title: 'الخريطة', icon: 'map' },
  { name: 'tours', title: 'جولات ⁦360°⁩', icon: 'globe' },
  { name: 'culture', title: 'الثقافة', icon: 'culture' },
];

// Home is the tab the app opens on and the one "back" returns to, whatever the tab order.
export const unstable_settings = { anchor: 'index' };

export default function TabsLayout() {
  // In a left-to-right layout (Expo Go / web), list the tabs reversed so "Home" sits on the right.
  const ordered = isRTL ? TABS : [...TABS].reverse();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.clay,
        tabBarInactiveTintColor: colors.muted,
        // Arabic glyphs are taller than Latin ones: give the bar room so labels aren't clipped.
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.line, height: 64 + insets.bottom, paddingTop: 6, paddingBottom: insets.bottom + 6 },
        tabBarLabelStyle: { fontFamily: fonts.bodySemi, fontSize: 11, lineHeight: 18 },
        sceneStyle: { backgroundColor: colors.sand },
      }}>
      {ordered.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{ title: t.title, tabBarIcon: ({ color }) => <Icon name={t.icon} color={String(color)} size={22} strokeWidth={1.9} /> }}
        />
      ))}
    </Tabs>
  );
}
