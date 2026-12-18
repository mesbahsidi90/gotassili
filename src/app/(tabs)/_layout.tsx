import { Redirect } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrushMark, TabIcon, type TabIconName } from '@/components/tab-icons';
import { S } from '@/data/strings';
import { useI18n, type L } from '@/i18n';
import { colors, fonts } from '@/theme';

const TABS: { name: string; title: L; icon: TabIconName }[] = [
  { name: 'index', title: S.tabs.experiences, icon: 'giraffe' },
  { name: 'visit', title: S.tabs.visit, icon: 'archer' },
  { name: 'map', title: S.tabs.map, icon: 'pin' },
  { name: 'settings', title: S.tabs.settings, icon: 'sunwheel' },
];

// Experiences is the tab the app opens on and the one "back" returns to.
export const unstable_settings = { anchor: 'index' };

export default function TabsLayout() {
  const { onboarded } = useI18n();
  if (!onboarded) return <Redirect href="/welcome" />;
  return (
    <Tabs backBehavior="initialRoute" tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
      {TABS.map((t) => (
        <Tabs.Screen key={t.name} name={t.name} />
      ))}
    </Tabs>
  );
}

/** Four rock-art pictograms over their labels; the open tab turns ochre, with the logo's brush stroke under it. */
function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { t, row } = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <View style={[row, { backgroundColor: colors.surface, paddingBottom: insets.bottom, borderTopWidth: 1, borderTopColor: colors.line }]}>
      {TABS.map((tab) => {
        const index = state.routes.findIndex((r) => r.name === tab.name);
        const focused = state.index === index;
        const color = focused ? colors.ochre : colors.muted;
        const onPress = () => {
          const route = state.routes[index];
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={tab.name}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={t(tab.title)}
            onPress={onPress}
            style={({ pressed }) => ({ flex: 1, alignItems: 'center', paddingTop: 10, paddingBottom: 6, gap: 3, opacity: pressed ? 0.75 : 1 })}>
            <View style={{ width: 52, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? 'rgba(224,138,87,.14)' : 'transparent' }}>
              <TabIcon name={tab.icon} size={28} color={color} />
            </View>
            <Text numberOfLines={1} style={{ fontFamily: focused ? fonts.bodyBold : fonts.bodySemi, fontSize: 12, lineHeight: 18, color }}>
              {t(tab.title)}
            </Text>
            <BrushMark color={focused ? colors.ochre : 'transparent'} />
          </Pressable>
        );
      })}
    </View>
  );
}
