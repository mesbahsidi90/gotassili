import { useState, type ReactElement } from 'react';
import { FlatList, useWindowDimensions, View } from 'react-native';

import { useI18n } from '@/i18n';
import { colors } from '@/theme';

type Props<T> = {
  items: T[];
  keyOf: (item: T) => string;
  render: (item: T) => ReactElement;
  /** share of the screen width one slide takes; the next one peeks in */
  width?: number;
};

const GAP = 12;
const SIDE = 22; // the screens' own padding: slides run to the screen edge

/**
 * Horizontal slides that snap one by one, with page dots. Starts from the right in Arabic.
 * Bleeds out of the screen padding so the next slide shows at the edge.
 */
export function Slider<T>({ items, keyOf, render, width = 0.78 }: Props<T>) {
  const { rtl } = useI18n();
  const { width: screen } = useWindowDimensions();
  const w = Math.min(Math.round(screen * width), 420);
  const [page, setPage] = useState(0);

  return (
    <View style={{ marginHorizontal: -SIDE, gap: 10 }}>
      <FlatList
        horizontal
        inverted={rtl}
        data={items}
        keyExtractor={keyOf}
        showsHorizontalScrollIndicator={false}
        snapToInterval={w + GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: SIDE, gap: GAP }}
        onScroll={(e) => setPage(Math.max(0, Math.min(items.length - 1, Math.round(e.nativeEvent.contentOffset.x / (w + GAP)))))}
        scrollEventThrottle={32}
        renderItem={({ item }) => <View style={{ width: w }}>{render(item)}</View>}
      />
      {items.length > 1 ? (
        <View style={{ flexDirection: rtl ? 'row-reverse' : 'row', justifyContent: 'center', gap: 6 }}>
          {items.map((it, i) => (
            <View key={keyOf(it)} style={{ width: i === page ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === page ? colors.ochre : colors.line }} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
