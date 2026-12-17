import { useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
// the encoder core only: the package's main entry also pulls in Node file and PNG code
import { create } from 'qrcode/lib/core/qrcode';

/** A QR code drawn with react-native-svg (no image, works offline). */
export function Qr({ value, size = 180 }: { value: string; size?: number }) {
  const { n, d } = useMemo(() => {
    const m = create(value, { errorCorrectionLevel: 'M' }).modules;
    let path = '';
    for (let y = 0; y < m.size; y++) for (let x = 0; x < m.size; x++) if (m.get(y, x)) path += `M${x} ${y}h1v1h-1z`;
    return { n: m.size, d: path };
  }, [value]);
  return (
    <Svg width={size} height={size} viewBox={`-2 -2 ${n + 4} ${n + 4}`}>
      <Rect x={-2} y={-2} width={n + 4} height={n + 4} fill="#FFFFFF" />
      <Path d={d} fill="#14110F" />
    </Svg>
  );
}
