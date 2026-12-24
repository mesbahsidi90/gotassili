/**
 * The Go Tassili brand: a plane whose wings and tail are the long tapering horns of the cattle
 * painted at Jabbaren (red ochre on sandstone),
 * and every file made from it — the logo, the app icons, the splash, favicons and store images.
 *
 *   node scripts/make-brand.mjs
 *
 * The name is drawn as shapes in Reem Kufi Bold (assets/brand/name-path.json, size 100,
 * baseline at y=0), so it looks the same everywhere without the font.
 */
import fs from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const at = (...p) => join(root, ...p);
const NAME = JSON.parse(fs.readFileSync(at('assets/brand/name-path.json'), 'utf8'));

const C = { pigment: '#8F2F1B', ochre: '#E08A57', sand: '#E9CDAB', stone: '#E3B87E', night: '#16100D' };

const FILTERS = `
<filter id="edge" x="-10%" y="-10%" width="120%" height="120%">
  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="5" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<filter id="paint" x="-10%" y="-10%" width="120%" height="120%">
  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="5" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.06 0.08" numOctaves="5" seed="21" result="w"/>
  <feColorMatrix in="w" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -6 4.8" result="worn"/>
  <feComposite in="d" in2="worn" operator="in"/>
</filter>
<filter id="stone" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.009 0.013" numOctaves="6" seed="11" result="t"/>
  <feDiffuseLighting in="t" surfaceScale="8" lighting-color="#FFEBD0" result="l"><feDistantLight azimuth="235" elevation="60"/></feDiffuseLighting>
  <feBlend in="l" in2="SourceGraphic" mode="multiply" result="lit"/>
  <feComposite in="lit" in2="SourceGraphic" operator="in"/>
</filter>`;

// The rock slab of the full logo (600 x 600 grid)
const SLAB = 'M70 92 C150 48 300 40 420 52 C500 60 548 96 556 170 C566 270 560 380 546 450 C534 520 470 556 380 560 C270 566 160 562 96 540 C46 522 36 470 40 390 C44 290 30 190 70 92 Z';

/** A brush stroke that swells and tapers, as the painters' did: a spine of [x, y, width] points. */
function brush(spine) {
  const q = [];
  for (let i = 0; i < spine.length - 1; i++) {
    const a = spine[Math.max(0, i - 1)], b = spine[i], c = spine[i + 1], d = spine[Math.min(spine.length - 1, i + 2)];
    for (let t = 0; t < 1; t += 1 / 14)
      q.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  q.push(spine.at(-1));
  const left = [], right = [];
  q.forEach(([x, y, w], i) => {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l * w / 2, ny = (b[0] - a[0]) / l * w / 2;
    left.push([x + nx, y + ny]); right.unshift([x - nx, y - ny]);
  });
  return left.concat(right);
}
const both = (spine) => [brush(spine), brush(spine.map(([x, y, w]) => [-x, y, w]))];

// The plane, nose up, then turned to climb to the right
const TURN = Math.PI / 4;
const STROKES = [
  brush([[0, -236, 16], [0, -214, 40], [0, -140, 56], [0, 0, 54], [0, 110, 34], [0, 196, 12]]), // body
  ...both([[2, -30, 100], [66, -20, 68], [138, 14, 42], [200, 60, 23], [238, 116, 4]]), // wings: horns
  ...both([[2, 132, 44], [40, 144, 30], [76, 172, 16], [96, 208, 3]]), // tail: smaller horns
  ...both([[86, -86, 13], [87, -60, 22], [90, -10, 20]]), // engines
].map((p) => p.map(([x, y]) => [x * Math.cos(TURN) - y * Math.sin(TURN), x * Math.sin(TURN) + y * Math.cos(TURN)]));
const PLANE = STROKES.map((p) => 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z').join('');
const xs = STROKES.flat().map((p) => p[0]), ys = STROKES.flat().map((p) => p[1]);
const MB = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };

/** The plane centred on cx, cy, `size` wide. */
const mark = (ink, cx, cy, size) => {
  const k = size / MB.w;
  return `<path fill="${ink}" transform="translate(${(cx - (MB.x + MB.w / 2) * k).toFixed(1)} ${(cy - (MB.y + MB.h / 2) * k).toFixed(1)}) scale(${k.toFixed(4)})" d="${PLANE}"/>`;
};

const name = (ink, x, baseline, size) =>
  `<g fill="${ink}" stroke="none" transform="translate(${x} ${baseline}) scale(${size / 100})">${NAME.svg}</g>`;
const nameWidth = (size) => NAME.width * size / 100;

const doc = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<title>Go Tassili</title>
<defs>${FILTERS}</defs>
${body}
</svg>`;

// 1. The full logo: the plane painted on a rock slab, the name below
const BADGE_NAME = 88;
const badge = doc(600, 600, `
<path filter="url(#stone)" fill="${C.stone}" d="${SLAB}"/>
<g filter="url(#paint)">${mark(C.pigment, 303, 256, 316)}</g>
<g filter="url(#edge)">${name(C.pigment, (600 - nameWidth(BADGE_NAME)) / 2, 510, BADGE_NAME)}</g>`);

// 2. The wide logo: mark on the left, name on the right, no slab (for headers)
const LOCK_NAME = 170, LH = 380, LOCK_MARK = 340, gap = 30;
const LW = Math.round(20 + LOCK_MARK + gap + nameWidth(LOCK_NAME) + 24);
const lockupBody = (markInk, nameInk) => `<g filter="url(#edge)">
  ${mark(markInk, 20 + LOCK_MARK / 2, LH / 2, LOCK_MARK)}
  ${name(nameInk, 20 + LOCK_MARK + gap, LH / 2 + 60, LOCK_NAME)}
</g>`;
const lockup = (markInk, nameInk) => doc(LW, LH, lockupBody(markInk, nameInk));

// 3. Icons, on a 1024 grid: the mark alone (the name is unreadable at icon size)
const markAt = (size, ink) => `<g filter="url(#edge)">${mark(ink, 512, 512, size)}</g>`;
const stoneSquare = `<rect width="1024" height="1024" fill="${C.stone}" filter="url(#stone)"/>`;
const icon = doc(1024, 1024, stoneSquare + markAt(740, C.pigment));
// Tiny icons: flat colour, a larger plane
const tiny = doc(1024, 1024, `<rect width="1024" height="1024" rx="200" fill="#EBC892"/>${mark(C.pigment, 512, 512, 880)}`);
// Android adaptive icon: the mark inside the 66% safe circle
const adaptiveBg = doc(1024, 1024, stoneSquare);
const adaptiveFg = doc(1024, 1024, markAt(500, C.pigment));
const mono = doc(1024, 1024, markAt(500, '#FFFFFF'));

const png = (svg, size, file) => sharp(Buffer.from(svg), { density: 144 }).resize(size).png().toFile(file);

fs.mkdirSync(at('assets/brand'), { recursive: true });
const write = (f, s) => fs.writeFileSync(at(f), s);
write('assets/brand/go-tassili-logo.svg', badge);
write('assets/brand/go-tassili-on-dark.svg', lockup(C.ochre, C.sand));
write('assets/brand/go-tassili-on-light.svg', lockup(C.pigment, C.pigment));
write('assets/brand/go-tassili-icon.svg', icon);

await png(badge, 1024, at('assets/brand/go-tassili-logo.png'));
await png(lockup(C.ochre, C.sand), 1200, at('assets/brand/go-tassili-on-dark.png'));
await png(lockup(C.pigment, C.pigment), 1200, at('assets/brand/go-tassili-on-light.png'));

// App (app.json)
await png(icon, 1024, at('assets/images/icon.png'));
await png(adaptiveBg, 1024, at('assets/images/android-icon-background.png'));
await png(adaptiveFg, 1024, at('assets/images/android-icon-foreground.png'));
await png(mono, 1024, at('assets/images/android-icon-monochrome.png'));
await png(badge, 512, at('assets/images/splash-icon.png'));
await png(tiny, 48, at('assets/images/favicon.png'));
await png(badge, 600, at('assets/images/logo-badge.png'));

// Website, dashboard, store
await png(icon, 1024, at('hosting/icon.png'));
await png(tiny, 64, at('hosting/favicon.png'));
await png(icon, 192, at('hosting/site/img/icon.png'));
await png(lockup(C.ochre, C.sand), 520, at('hosting/site/img/logo-on-dark.png'));
await png(tiny, 64, at('admin/public/favicon.png'));
await png(icon, 512, at('store/icon-512.png'));
const feature = doc(1024, 500, `<rect width="1024" height="500" fill="${C.stone}" filter="url(#stone)"/>
<g transform="translate(${(1024 - LW * 0.78) / 2} ${(500 - LH * 0.78) / 2}) scale(0.78)">
  ${lockupBody(C.pigment, C.pigment)}
</g>`);
await png(feature, 1024, at('store/feature-graphic.png'));

// Preview sheet: icon as iOS and Android show it, favicon, logos
const roundSq = (s) => Buffer.from(`<svg width="${s}" height="${s}"><rect width="${s}" height="${s}" rx="${s * 0.225}" fill="#fff"/></svg>`);
const circle = (s) => Buffer.from(`<svg width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}" fill="#fff"/></svg>`);
const ios = await sharp(await sharp(at('assets/images/icon.png')).resize(300).toBuffer()).composite([{ input: roundSq(300), blend: 'dest-in' }]).png().toBuffer();
const andr = await sharp(await sharp(await sharp(at('assets/images/android-icon-background.png')).composite([{ input: at('assets/images/android-icon-foreground.png') }]).png().toBuffer()).resize(300).png().toBuffer()).composite([{ input: circle(300), blend: 'dest-in' }]).png().toBuffer();
const small = await sharp(await sharp(at('assets/images/icon.png')).resize(72).toBuffer()).composite([{ input: roundSq(72), blend: 'dest-in' }]).png().toBuffer();
const monoTile = await sharp({ create: { width: 120, height: 120, channels: 4, background: '#3A2D26' } }).composite([{ input: await sharp(at('assets/images/android-icon-monochrome.png')).resize(120).toBuffer() }]).png().toBuffer();
const darkBar = await sharp({ create: { width: 720, height: 120, channels: 4, background: C.night } }).composite([{ input: await sharp(at('assets/brand/go-tassili-on-dark.png')).resize({ height: 90 }).toBuffer(), left: 20, top: 15 }]).png().toBuffer();
await sharp({ create: { width: 1400, height: 760, channels: 3, background: '#EDE6DD' } })
  .composite([
    { input: await sharp(at('assets/brand/go-tassili-logo.png')).resize(420).toBuffer(), left: 20, top: 20 },
    { input: ios, left: 470, top: 40 }, { input: andr, left: 800, top: 40 },
    { input: small, left: 1140, top: 40 }, { input: await sharp(at('assets/images/favicon.png')).toBuffer(), left: 1240, top: 52 },
    { input: monoTile, left: 1140, top: 150 },
    { input: darkBar, left: 470, top: 400 },
    { input: await sharp(at('assets/brand/go-tassili-on-light.png')).resize({ height: 90 }).toBuffer(), left: 490, top: 560 },
  ])
  .jpeg({ quality: 85 }).toFile(at('assets/brand/preview.jpg'));
console.log('brand done', { lockup: `${LW}x${LH}` });
