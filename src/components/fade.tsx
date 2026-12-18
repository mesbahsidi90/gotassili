import { useId } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/** A smooth dark fade (no banding), for text over photos. `from="top"` is darkest at the top. */
export function Fade({ from = 'bottom', color = '#000', max = 0.8, style }: { from?: 'top' | 'bottom'; color?: string; max?: number; style?: StyleProp<ViewStyle> }) {
  const id = useId().replace(/:/g, '');
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, [from]: 0 }, style]}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1={from === 'top' ? '1' : '0'} x2="0" y2={from === 'top' ? '0' : '1'}>
            <Stop offset="0" stopColor={color} stopOpacity={0} />
            <Stop offset="0.45" stopColor={color} stopOpacity={max * 0.45} />
            <Stop offset="1" stopColor={color} stopOpacity={max} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
