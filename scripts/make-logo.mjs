import fs from 'node:fs';
import sharp from 'sharp';
import { shape } from './shape-text.mjs';
const F = process.env.FONTS ?? 'fonts/';
const OUT = process.argv[2] ?? '../logo';

/** Rock-art figures, drawn as rough polygons in a 100x100 box (Tassili style). */
let seed = 7;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280 - 0.5);
const rough = (pts, j = 1.2) => 'M' + pts.map(([x, y]) => `${(x + rnd() * j).toFixed(1)} ${(y + rnd() * j).toFixed(1)}`).join(' L') + ' Z';
const FIG = {
  // giraffe, facing right: sloping back, long neck, small ossicones, spots cut out
  giraffe: rough([[10, 62], [16, 52], [42, 40], [58, 12], [57, 4], [60, 2], [62, 6], [64, 2], [67, 4], [66, 8], [74, 8], [79, 13], [70, 16], [60, 46], [59, 96], [55, 96], [53, 62], [51, 62], [50, 96], [46, 96], [45, 62], [32, 63], [31, 96], [27, 96], [26, 64], [24, 64], [23, 96], [19, 96], [18, 62], [14, 60]], 0.8)
    + ' M30 50 a3 3 0 1 0 0.1 0 Z M40 52 a2.6 2.6 0 1 0 0.1 0 Z M47 44 a2.4 2.4 0 1 0 0.1 0 Z M54 30 a2.2 2.2 0 1 0 0.1 0 Z M22 56 a2.2 2.2 0 1 0 0.1 0 Z',
  // round-head figure, arms raised
  roundhead: 'M50 6 C60 6 66 13 66 22 C66 31 60 36 50 36 C40 36 34 31 34 22 C34 13 40 6 50 6 Z ' + rough([[44, 38], [56, 38], [60, 46], [76, 30], [82, 30], [64, 56], [60, 70], [66, 96], [59, 96], [51, 74], [49, 74], [41, 96], [34, 96], [40, 70], [36, 56], [18, 30], [24, 30], [40, 46]]),
  // cow, facing left (body only; the lyre horns are drawn as strokes, see HORNS)
  cow: rough([[18, 46], [26, 42], [76, 40], [90, 46], [94, 60], [88, 62], [87, 96], [82, 96], [80, 72], [72, 72], [70, 96], [65, 96], [63, 74], [44, 74], [42, 96], [37, 96], [35, 74], [31, 72], [29, 96], [24, 96], [23, 66], [18, 60], [8, 62], [3, 55], [10, 44]], 0.8),
  // archer with bow, running right
  archer: rough([[46, 6], [54, 6], [56, 16], [52, 22], [58, 30], [72, 20], [74, 22], [60, 38], [62, 54], [78, 92], [72, 94], [54, 66], [40, 94], [34, 92], [46, 58], [44, 36], [30, 44], [28, 40], [46, 26], [44, 16]]) + ' M80 8 C94 26 94 52 80 70 L78 68 C90 50 90 28 78 10 Z',
};

const HORNS = 'M11 45 C2 36 2 22 12 13 M17 44 C26 36 28 24 20 14';
const C = { deep: '#9E4422', ochre: '#E08A57', sand: '#E9CDAB', night: '#16100D', cream: '#F7F1E8' };

function build({ dark = false, latin = true, bg = dark } = {}) {
  const ink1 = dark ? C.sand : C.deep;      // التاسيلي
  const ink2 = C.ochre;                      // روح + figures
  const ruh = shape(F + 'ArefRuqaa-Bold.ttf', 'روح', 170);
  const tas = shape(F + 'ArefRuqaa-Bold.ttf', 'التاسيلي', 200);
  const gap = 22, W = 1000;
  const total = ruh.width + gap + tas.width;
  const x0 = (W - total) / 2, base = 300;
  const fig = (name, x, y, s, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path fill-rule="evenodd" d="${FIG[name]}"/>${name === 'cow' ? `<path d="${HORNS}" fill="none" stroke="${ink2}" stroke-width="4.5" stroke-linecap="round"/>` : ''}</g>`;
  const latinRow = latin ? (() => {
    const g = shape(F + 'ReemKufi-VF.ttf', 'GoTassili', 54);
    return `<g transform="translate(${(W - g.width) / 2} 452)" fill="${ink1}">${g.svg}</g>`;
  })() : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${latin ? 490 : 400}">
  ${bg ? `<rect width="100%" height="100%" fill="${C.night}"/>` : ''}
  <!-- rock-art frieze above the word -->
  <g fill="${ink2}" opacity="0.95">
    ${fig('giraffe', x0 + 20, 6, 1.4)}
    ${fig('roundhead', x0 + 165, 52, 0.95)}
    ${fig('archer', x0 + 262, 60, 0.88)}
  </g>
  <g fill="${ink2}" opacity="0.9">${fig('cow', x0 + total - 175, 46, 1.25)}</g>
  <!-- the name: روح (right) and التاسيلي (left) -->
  <g transform="translate(${x0 + tas.width + gap} ${base})" fill="${ink2}">${ruh.svg}</g>
  <g transform="translate(${x0} ${base})" fill="${ink1}">${tas.svg}</g>
  <!-- brush stroke under the word, ending in pigment dots -->
  <path d="M${x0 + total + 10} ${base + 58} C${x0 + total - 200} ${base + 104} ${x0 + 220} ${base + 96} ${x0 + 40} ${base + 70} C${x0 + 210} ${base + 86} ${x0 + total - 210} ${base + 88} ${x0 + total + 10} ${base + 58} Z" fill="${ink2}"/>
  <g fill="${ink2}">
    <circle cx="${x0 + 18}" cy="${base + 64}" r="7"/><circle cx="${x0 - 4}" cy="${base + 56}" r="5"/><circle cx="${x0 - 22}" cy="${base + 46}" r="3.5"/>
  </g>
  ${latinRow}
</svg>`;
}

fs.mkdirSync(OUT, { recursive: true });
const variants = { 'logo': build(), 'logo-dark': build({ dark: true }), 'logo-ar': build({ latin: false }), 'logo-ar-dark': build({ dark: true, latin: false }), 'logo-on-dark': build({ dark: true, bg: false }), 'logo-ar-on-dark': build({ dark: true, latin: false, bg: false }) };
for (const [n, svg] of Object.entries(variants)) {
  fs.writeFileSync(`${OUT}/${n}.svg`, svg);
  await sharp(Buffer.from(svg)).resize(1000).png().toFile(`${OUT}/${n}.png`);
}
const a = await sharp(`${OUT}/logo.png`).flatten({ background: C.cream }).toBuffer();
const b = await sharp(`${OUT}/logo-dark.png`).toBuffer();
await sharp({ create: { width: 1000, height: 980, channels: 3, background: C.cream } }).composite([{ input: a, top: 0, left: 0 }, { input: b, top: 490, left: 0 }]).jpeg({ quality: 85 }).toFile(`${OUT}/sheet.jpg`);
console.log('ok');
