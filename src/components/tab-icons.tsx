import Svg, { Circle, Path } from 'react-native-svg';

/**
 * Tab bar pictograms in the style of the logo: filled figures from the Tassili rock art,
 * drawn in a 100×100 box. The giraffe and the archer are the logo's own figures.
 */
export type TabIconName = 'giraffe' | 'archer' | 'pin' | 'sunwheel' | 'tifinagh';

const GIRAFFE =
  'M10.0 62.0 L15.7 51.8 L42.0 40.0 L57.7 12.3 L57.1 3.9 L59.8 2.2 L62.1 5.7 L64.0 1.8 L67.1 3.7 L66.0 8.0 L73.7 7.6 L79.4 13.4 L69.7 16.0 L60.4 45.8 L58.9 96.0 L53.1 95.8 L51.7 62.4 L51.0 61.8 L50.0 95.9 L44.7 96.2 L44.9 61.9 L31.7 63.3 L31.8 96.3 L26.0 95.8 L26.1 63.9 L24.2 64.1 L23.7 95.8 L18.0 95.7 L17.6 61.9 L14.1 60.1 Z ' +
  'M30 47 a3.4 3.4 0 1 0 0.1 0 Z M40 49 a3 3 0 1 0 0.1 0 Z M48 41 a2.8 2.8 0 1 0 0.1 0 Z M55 27 a2.6 2.6 0 1 0 0.1 0 Z';
const ARCHER =
  'M45.7 5.8 L53.5 6.5 L55.5 15.5 L51.6 21.8 L57.4 30.1 L71.9 19.9 L74.0 22.5 L60.0 37.9 L61.5 54.5 L78.2 92.0 L72.5 94.2 L54.0 66.6 L40.5 93.9 L34.0 92.2 L46.3 58.5 L44.1 36.6 L30.2 44.4 L27.9 39.5 L46.6 26.1 L44.2 15.9 Z M80 8 C94 26 94 52 80 70 L77 67 C88 50 88 28 77 11 Z';
/** A pin over a dotted route, like a trail painted on the rock. */
const PIN = 'M56 4 C72 4 84 16 84 31 C84 50 56 74 56 74 C56 74 28 50 28 31 C28 16 40 4 56 4 Z M56 21 a10 10 0 1 0 0.1 0 Z';
const ROUTE: [number, number][] = [[14, 92], [26, 86], [38, 88], [50, 84]];
/** Sun wheel, a frequent engraved motif (and a reminder of a settings gear). */
const SUN_RING = 'M50 24 a26 26 0 1 0 0.1 0 Z M50 36 a14 14 0 1 1 -0.1 0 Z';
const SUN_DOTS: [number, number][] = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  return [50 + Math.cos(a) * 40, 50 + Math.sin(a) * 40];
});
/** Speech bubble holding ⵣ (yaz), the Tifinagh letter that stands for the Amazigh people. */
const BUBBLE = 'M14 12 H86 a6 6 0 0 1 6 6 V68 a6 6 0 0 1 -6 6 H44 L24 92 V74 H14 a6 6 0 0 1 -6 -6 V18 a6 6 0 0 1 6 -6 Z';
const YAZ = 'M50 22 V64 M35 24 C46 33 46 53 35 62 M65 24 C54 33 54 53 65 62';

export function TabIcon({ name, size = 30, color }: { name: TabIconName; size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {name === 'giraffe' ? <Path d={GIRAFFE} fill={color} fillRule="evenodd" /> : null}
      {name === 'archer' ? <Path d={ARCHER} fill={color} /> : null}
      {name === 'pin' ? (
        <>
          <Path d={PIN} fill={color} fillRule="evenodd" />
          {ROUTE.map(([x, y]) => (
            <Circle key={x} cx={x} cy={y} r={5} fill={color} />
          ))}
        </>
      ) : null}
      {name === 'sunwheel' ? (
        <>
          <Path d={SUN_RING} fill={color} fillRule="evenodd" />
          <Circle cx={50} cy={50} r={6} fill={color} />
          {SUN_DOTS.map(([x, y]) => (
            <Circle key={`${x.toFixed(1)}-${y.toFixed(1)}`} cx={x} cy={y} r={6.5} fill={color} />
          ))}
        </>
      ) : null}
      {name === 'tifinagh' ? (
        <>
          <Path d={BUBBLE} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" />
          <Path d={YAZ} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
        </>
      ) : null}
    </Svg>
  );
}

/** The brush stroke from the logo, shown under the open tab's label. */
export function BrushMark({ color, width = 34 }: { color: string; width?: number }) {
  return (
    <Svg width={width} height={width * 0.18} viewBox="0 0 100 18">
      <Path d="M98 4 C70 16 30 15 6 9 C30 11 70 11 98 4 Z" fill={color} />
      <Circle cx={3} cy={8} r={2.4} fill={color} />
    </Svg>
  );
}
