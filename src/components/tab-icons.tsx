import Svg, { Circle, Path } from 'react-native-svg';

/**
 * Tab bar pictograms in the style of the logo: filled figures from the Tassili rock art,
 * drawn in a 100×100 box. The giraffe and the archer are the logo's own figures.
 */
export type TabIconName = 'giraffe' | 'archer' | 'camel' | 'tent' | 'traveler' | 'pin' | 'sunwheel' | 'tifinagh' | 'cow';

const GIRAFFE =
  'M10.0 62.0 L15.7 51.8 L42.0 40.0 L57.7 12.3 L57.1 3.9 L59.8 2.2 L62.1 5.7 L64.0 1.8 L67.1 3.7 L66.0 8.0 L73.7 7.6 L79.4 13.4 L69.7 16.0 L60.4 45.8 L58.9 96.0 L53.1 95.8 L51.7 62.4 L51.0 61.8 L50.0 95.9 L44.7 96.2 L44.9 61.9 L31.7 63.3 L31.8 96.3 L26.0 95.8 L26.1 63.9 L24.2 64.1 L23.7 95.8 L18.0 95.7 L17.6 61.9 L14.1 60.1 Z ' +
  'M30 47 a3.4 3.4 0 1 0 0.1 0 Z M40 49 a3 3 0 1 0 0.1 0 Z M48 41 a2.8 2.8 0 1 0 0.1 0 Z M55 27 a2.6 2.6 0 1 0 0.1 0 Z';
const ARCHER =
  'M45.7 5.8 L53.5 6.5 L55.5 15.5 L51.6 21.8 L57.4 30.1 L71.9 19.9 L74.0 22.5 L60.0 37.9 L61.5 54.5 L78.2 92.0 L72.5 94.2 L54.0 66.6 L40.5 93.9 L34.0 92.2 L46.3 58.5 L44.1 36.6 L30.2 44.4 L27.9 39.5 L46.6 26.1 L44.2 15.9 Z M80 8 C94 26 94 52 80 70 L77 67 C88 50 88 28 77 11 Z';
/** A camel and its rider, from the late "camel period" engravings: trips and caravans. */
const CAMEL =
  'M18 50 C22 40 32 33 40 29 C46 26 52 29 56 38 L66 42 L76 29 L79 21 L89 21 L92 27 L83 29 L75 48 C72 56 70 60 68 62 L68 94 L63 94 L62 67 L58 67 L57 94 L52 94 L51 64 L41 64 L40 94 L35 94 L34 66 L30 66 L29 94 L24 94 L24 62 C20 60 18 56 18 50 Z M46 9 a5 5 0 1 0 0.1 0 Z M40 18 L52 18 L54 30 L39 30 Z';
/** A Tuareg tent (ehan) on its poles, held by ropes, under the stars: where to stay. */
const TENT =
  'M10 56 C22 30 78 30 90 56 L90 60 L84 67 L78 60 L72 67 L66 60 L60 67 L54 60 L48 67 L42 60 L36 67 L30 60 L24 67 L18 60 L10 60 Z M27 62 h5 v28 h-5 Z M47.5 60 h5 v30 h-5 Z M68 62 h5 v28 h-5 Z M10 54 L3 90 L7 90 L13 57 Z M90 54 L97 90 L93 90 L87 57 Z M14 89 h72 v4 h-72 Z';
const STARS: [number, number][] = [[20, 16], [50, 11], [80, 17]];
/** A veiled Tuareg in his robe, holding a spear, as on the late engravings: the visitor's own space. */
const TRAVELER =
  'M46 5 a13 13 0 1 0 0.1 0 Z M37 15 h18 v5 h-18 Z ' +
  'M30 37 C34 32 58 32 62 37 L72 90 L54 90 L50 70 L46 90 L20 90 Z';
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

/** The Weeping Cow, after the engraving: horns, long head, a tear. */
const COW = 'M39 42 L61 42 L64 56 L57 76 C60 84 56 93 50 93 C44 93 40 84 43 76 L36 56 Z M43.5 55 a3.6 3.6 0 1 0 0.1 0 Z M56.5 55 a3.6 3.6 0 1 0 0.1 0 Z M35 46 L20 52 L34 57 Z M65 46 L80 52 L66 57 Z';
const COW_HORNS = 'M42 41 C22 40 14 26 17 7 M58 41 C78 40 86 26 83 7';

export function TabIcon({ name, size = 30, color }: { name: TabIconName; size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {name === 'giraffe' ? <Path d={GIRAFFE} fill={color} fillRule="evenodd" /> : null}
      {name === 'archer' ? <Path d={ARCHER} fill={color} /> : null}
      {name === 'camel' ? (
        <>
          <Path d={CAMEL} fill={color} />
          <Path d="M19 52 L13 66" stroke={color} strokeWidth={4} strokeLinecap="round" />
        </>
      ) : null}
      {name === 'cow' ? (
        <>
          <Path d={COW} fill={color} fillRule="evenodd" />
          <Path d={COW_HORNS} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
          <Path d="M29 66 C25 72 24 75 24 77 a5 5 0 0 0 10 0 C34 75 33 72 29 66 Z" fill={color} />
        </>
      ) : null}
      {name === 'tent' ? (
        <>
          <Path d={TENT} fill={color} />
          {STARS.map(([x, y]) => (
            <Circle key={x} cx={x} cy={y} r={3.5} fill={color} />
          ))}
        </>
      ) : null}
      {name === 'traveler' ? (
        <>
          <Path d={TRAVELER} fill={color} fillRule="evenodd" />
          <Path d="M82 4 L82 95 M60 44 L82 52" stroke={color} strokeWidth={5} strokeLinecap="round" />
          <Path d="M82 2 L77 14 L87 14 Z" fill={color} />
        </>
      ) : null}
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
