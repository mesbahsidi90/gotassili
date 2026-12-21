/**
 * The Go Tassili brand: a plane drawn like a Tassili rock painting (ochre pigment on sandstone),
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

const C = { pigment: '#8A2F1A', ochre: '#E08A57', sand: '#E9CDAB', stone: '#E9D0A6', night: '#16100D' };

const FILTERS = `
<filter id="rough" x="-10%" y="-10%" width="120%" height="120%">
  <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="7" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="grain"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.95" result="holes"/>
  <feComposite in="d" in2="holes" operator="in"/>
</filter>
<filter id="stone" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="4" seed="11" result="t"/>
  <feColorMatrix in="t" type="matrix" values="0 0 0 0 0.85  0 0 0 0 0.68  0 0 0 0 0.48  0 0 0 0.55 0" result="tint"/>
  <feComposite in="tint" in2="SourceGraphic" operator="in" result="tex"/>
  <feBlend in="tex" in2="SourceGraphic" mode="multiply"/>
</filter>`;

// The rock slab of the full logo (600 x 600 grid)
const SLAB = 'M70 92 C150 48 300 40 420 52 C500 60 548 96 556 170 C566 270 560 380 546 450 C534 520 470 556 380 560 C270 566 160 562 96 540 C46 522 36 470 40 390 C44 290 30 190 70 92 Z';

// The plane, nose up, centred on 0 0
const PLANE = `M0 -128 C13 -116 16 -86 16 -46 L16 -22 L118 26 C124 29 124 40 118 42 L16 22
  L15 74 L58 98 C62 101 61 110 56 110 L12 100 C8 112 4 118 0 122
  C-4 118 -8 112 -12 100 L-56 110 C-61 110 -62 101 -58 98 L-15 74 L-16 22
  L-118 42 C-124 40 -124 29 -118 26 L-16 -22 L-16 -46 C-16 -86 -13 -116 0 -128 Z`;

/** The mark on the 600 grid: dotted flight path, plane, sun; with `scene`, the ground and two people. */
const mark = (ink, { scene = false } = {}) => `
<g fill="${ink}" stroke="${ink}">
  <g stroke="none">
    <circle cx="118" cy="372" r="7"/><circle cx="146" cy="352" r="7.5"/>
    <circle cx="176" cy="336" r="8"/><circle cx="208" cy="322" r="8.5"/>
  </g>
  <g transform="translate(330 238) rotate(48)">
    <path stroke="none" d="${PLANE}"/>
    <path stroke-width="9" stroke-linecap="round" fill="none" d="M52 6 L52 30 M-52 6 L-52 30"/>
  </g>
  <circle cx="470" cy="128" r="17" stroke="none"/>
  <path fill="none" stroke-width="6" stroke-linecap="round"
        d="M470 92 L470 82 M470 164 L470 174 M434 128 L424 128 M506 128 L516 128 M445 103 L438 96 M495 153 L502 160 M495 103 L502 96 M445 153 L438 160"/>
  ${scene ? `
  <path fill="none" stroke-width="5" stroke-linecap="round" d="M92 420 C200 410 400 412 508 422"/>
  <g fill="none" stroke-width="6" stroke-linecap="round">
    <circle cx="430" cy="352" r="8" fill="${ink}" stroke="none"/>
    <path d="M430 362 L428 392 M428 392 L418 414 M428 392 L440 414 M430 372 L414 360 M430 372 L448 354"/>
    <circle cx="470" cy="358" r="7" fill="${ink}" stroke="none"/>
    <path d="M470 367 L469 394 M469 394 L460 414 M469 394 L479 414 M470 376 L456 386 M470 376 L486 364"/>
  </g>` : ''}
</g>`;
// Bounds of mark() without the scene, on the 600 grid
const MB = { x: 105, y: 78, w: 415, h: 304 };

const name = (ink, x, baseline, size) =>
  `<g fill="${ink}" stroke="none" transform="translate(${x} ${baseline}) scale(${size / 100})">${NAME.svg}</g>`;
const nameWidth = (size) => NAME.width * size / 100;

const doc = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<title>Go Tassili</title>
<defs>${FILTERS}</defs>
${body}
</svg>`;

// 1. The full logo: the scene on a rock slab, the name below
const BADGE_NAME = 84;
const badge = doc(600, 600, `
<path filter="url(#stone)" fill="${C.stone}" d="${SLAB}"/>
<g filter="url(#rough)">
  ${mark(C.pigment, { scene: true })}
  ${name(C.pigment, (600 - nameWidth(BADGE_NAME)) / 2, 512, BADGE_NAME)}
</g>`);

// 2. The wide logo: mark on the left, name on the right, no slab (for headers)
const LOCK_NAME = 150, LH = 380, gap = 34;
const LW = Math.round(20 + MB.w + gap + nameWidth(LOCK_NAME) + 24);
const lockup = (markInk, nameInk) => doc(LW, LH, `
<g filter="url(#rough)">
  <g transform="translate(${20 - MB.x} ${(LH - MB.h) / 2 - MB.y})">${mark(markInk)}</g>
  ${name(nameInk, 20 + MB.w + gap, LH / 2 + 54, LOCK_NAME)}
</g>`);

// 3. Icons, on a 1024 grid: the mark alone (the name is unreadable at icon size)
const markAt = (scale, ink) =>
  `<g filter="url(#rough)" transform="translate(${512 - (MB.x + MB.w / 2) * scale} ${512 - (MB.y + MB.h / 2) * scale}) scale(${scale})">${mark(ink)}</g>`;
const stoneSquare = `<rect width="1024" height="1024" fill="${C.stone}" filter="url(#stone)"/>`;
const icon = doc(1024, 1024, stoneSquare + markAt(1.75, C.pigment));
// Android adaptive icon: the mark inside the 66% safe circle
const adaptiveBg = doc(1024, 1024, stoneSquare);
const adaptiveFg = doc(1024, 1024, markAt(1.15, C.pigment));
const mono = doc(1024, 1024, markAt(1.15, '#FFFFFF'));

const png = (svg, size, file) => sharp(Buffer.from(svg), { density: 300 }).resize(size).png().toFile(file);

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
await png(icon, 48, at('assets/images/favicon.png'));
await png(badge, 600, at('assets/images/logo-badge.png'));

// Website, dashboard, store
await png(icon, 1024, at('hosting/icon.png'));
await png(icon, 64, at('hosting/favicon.png'));
await png(icon, 192, at('hosting/site/img/icon.png'));
await png(lockup(C.ochre, C.sand), 520, at('hosting/site/img/logo-on-dark.png'));
await png(icon, 64, at('admin/public/favicon.png'));
await png(icon, 512, at('store/icon-512.png'));
const feature = doc(1024, 500, `<rect width="1024" height="500" fill="${C.stone}" filter="url(#stone)"/>
<g transform="translate(${(1024 - LW * 0.78) / 2} ${(500 - LH * 0.78) / 2}) scale(0.78)">
  <g filter="url(#rough)">
    <g transform="translate(${20 - MB.x} ${(LH - MB.h) / 2 - MB.y})">${mark(C.pigment)}</g>
    ${name(C.pigment, 20 + MB.w + gap, LH / 2 + 54, LOCK_NAME)}
  </g>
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
