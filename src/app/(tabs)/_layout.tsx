import { Redirect } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/kit';
import { S } from '@/data/strings';
import { useI18n, type L } from '@/i18n';
import { colors, fonts } from '@/theme';

const TABS: { name: string; title: L; icon: IconName }[] = [
  { name: 'index', title: S.tabs.experiences, icon: 'giraffe' },
  { name: 'visit', title: S.tabs.visit, icon: 'plateau' },
  { name: 'settings', title: S.tabs.settings, icon: 'sliders' },
  { name: 'language', title: S.tabs.language, icon: 'speech' },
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

/** Four equal blocks: a large line icon over its label; the open tab is lit and marked in ochre. */
function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { t, row } = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <View style={[row, { backgroundColor: colors.surface, paddingBottom: insets.bottom, borderTopWidth: 1, borderTopColor: colors.line }]}>
      {TABS.map((tab) => {
        const index = state.routes.findIndex((r) => r.name === tab.name);
        const focused = state.index === index;
        const color = focused ? colors.text : colors.muted;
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
            style={{ flex: 1, alignItems: 'center', paddingTop: 10, paddingBottom: 8, gap: 4, backgroundColor: focused ? colors.surfaceHi : 'transparent' }}>
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, backgroundColor: focused ? colors.ochre : 'transparent' }} />
            <Icon name={tab.icon} size={30} color={color} strokeWidth={1.4} />
            <Text numberOfLines={1} style={{ fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 19, color }}>
              {t(tab.title)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
