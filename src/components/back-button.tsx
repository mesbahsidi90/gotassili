import { router } from 'expo-router';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/kit';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors } from '@/theme';

/** Round back button placed on the reading-start corner; the arrow points the way back. */
export function BackButton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { t, rtl } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(S.site.back)}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={[
        { width: 44, height: 44, borderRadius: 999, backgroundColor: 'rgba(22,16,13,.75)', alignItems: 'center', justifyContent: 'center' },
        rtl ? { right: 16 } : { left: 16 },
        style,
      ]}>
      <Icon name={rtl ? 'back' : 'forward'} size={20} color={colors.text} />
    </Pressable>
  );
}
