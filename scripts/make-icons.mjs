import sharp from 'sharp';
import fs from 'node:fs';
const OUT = process.argv[2] ?? '.';
fs.mkdirSync(OUT, { recursive: true });

// Tassili "rock forest": eroded sandstone pillars with caps, on a 1024 grid, ground at y=1024
// Tassili "rock forest": angular eroded towers with flat tops, a little overhang, on a low ground
const poly = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L') + ' Z';
const GROUND = 'M0 1024 L0 792 C90 774 170 776 250 788 C330 800 400 778 500 782 C600 786 660 804 760 796 C850 788 930 778 1024 788 L1024 1024 Z';
const ROCKS = [
  GROUND,
  // small block, left
  poly([[96, 800], [104, 700], [92, 690], [98, 662], [168, 656], [182, 668], [174, 684], [180, 800]]),
  // tall tower with an overhanging cap and a notch
  poly([[238, 800], [252, 560], [244, 540], [256, 480], [234, 468], [240, 440], [300, 424], [362, 432], [372, 456], [352, 470], [350, 520], [362, 540], [352, 600], [360, 800]]),
  // short broken pillar
  poly([[438, 800], [446, 690], [436, 676], [444, 640], [480, 630], [520, 638], [526, 660], [514, 676], [522, 800]]),
  // the big one: wide, stepped top
  poly([[612, 800], [626, 600], [610, 586], [620, 520], [650, 512], [656, 486], [706, 476], [760, 482], [790, 500], [798, 530], [782, 546], [788, 620], [776, 640], [794, 800]]),
  // far right block
  poly([[870, 800], [878, 716], [868, 704], [874, 676], [934, 670], [948, 684], [938, 700], [946, 800]]),
].join(' ');

const defs = `
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1A100C"/>
    <stop offset="0.55" stop-color="#4A2616"/>
    <stop offset="0.78" stop-color="#B5562C"/>
    <stop offset="1" stop-color="#E08A57"/>
  </linearGradient>
  <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#F7E2BE"/>
    <stop offset="0.7" stop-color="#E9CDAB"/>
    <stop offset="1" stop-color="#E08A57"/>
  </radialGradient>
  <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#F3B57E" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#F3B57E" stop-opacity="0"/>
  </radialGradient>
</defs>`;

const mark = (scale = 1, dx = 0, dy = 0) => `
<g transform="translate(${dx} ${dy}) scale(${scale})">
  <circle cx="512" cy="560" r="330" fill="url(#glow)"/>
  <circle cx="512" cy="560" r="196" fill="url(#sun)"/>
  <path d="${ROCKS}" fill="#16100D"/>
</g>`;

const svg = (w, h, body, bg = true) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 1024 1024">${defs}${bg ? '<rect width="1024" height="1024" fill="url(#sky)"/>' : ''}${body}</svg>`);

// full icon (iOS, store, web)
await sharp(svg(1024, 1024, mark())).png().toFile(`${OUT}/icon.png`);
// Android adaptive: background = sky, foreground = sun + rocks inside the safe zone (66%)
await sharp(svg(1024, 1024, '')).png().toFile(`${OUT}/android-icon-background.png`);
await sharp(svg(1024, 1024, mark(0.8, 102, 160) + '<rect x="0" y="808" width="1024" height="216" fill="#16100D"/>', false)).png().toFile(`${OUT}/android-icon-foreground.png`);
// Android themed icon: one colour, shape only
// themed icon: the sun with the pillars cut out of it, one colour, inside the safe zone
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <mask id="m"><rect width="1024" height="1024" fill="#fff"/><path d="${ROCKS}" fill="#000" transform="translate(0 6)"/></mask>
  <g transform="translate(512 512) scale(1.05) translate(-512 -560)">
    <circle cx="512" cy="560" r="196" fill="#fff" mask="url(#m)"/>
  </g>
  <clipPath id="k"><circle cx="512" cy="560" r="300"/></clipPath>
</svg>`)).png().toFile(`${OUT}/android-icon-monochrome.png`);
// splash: the mark on transparent (the splash background is the app's night colour)
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 1024 1024">${defs}<clipPath id="c"><circle cx="512" cy="512" r="500"/></clipPath><g clip-path="url(#c)"><rect width="1024" height="1024" fill="url(#sky)"/>${mark()}</g></svg>`)).png().toFile(`${OUT}/splash-icon.png`);
await sharp(svg(48, 48, mark())).png().toFile(`${OUT}/favicon.png`);
// preview sheet: icon in a rounded square at several sizes, and the Android circle
const r = (s) => sharp(svg(s, s, mark())).png().toBuffer();
const round = Buffer.from('<svg width="1024" height="1024"><rect width="1024" height="1024" rx="230" fill="#fff"/></svg>');
const big = await sharp(await r(512)).composite([{ input: await sharp(round).resize(512, 512).png().toBuffer(), blend: 'dest-in' }]).png().toBuffer();
const circ = Buffer.from('<svg width="512" height="512"><circle cx="256" cy="256" r="256" fill="#fff"/></svg>');
const adaptive = await sharp(await sharp(`${OUT}/android-icon-background.png`).composite([{ input: `${OUT}/android-icon-foreground.png` }]).png().toBuffer()).resize(512, 512).png().toBuffer();
const ad = await sharp(adaptive).composite([{ input: circ, blend: 'dest-in' }]).png().toBuffer();
const small = await sharp(await r(96)).composite([{ input: await sharp(round).resize(96, 96).png().toBuffer(), blend: 'dest-in' }]).png().toBuffer();
const mono96 = await sharp({ create: { width: 160, height: 160, channels: 4, background: '#3A2D26' } }).composite([{ input: await sharp(`${OUT}/android-icon-monochrome.png`).resize(160, 160).png().toBuffer() }]).png().toBuffer();
await sharp({ create: { width: 1400, height: 560, channels: 3, background: '#EDE6DD' } })
  .composite([{ input: big, left: 20, top: 24 }, { input: ad, left: 560, top: 24 }, { input: small, left: 1110, top: 60 }, { input: await sharp(`${OUT}/favicon.png`).toBuffer(), left: 1240, top: 84 }, { input: mono96, left: 1110, top: 220 }, { input: await sharp(`${OUT}/splash-icon.png`).resize(140, 140).toBuffer(), left: 1110, top: 400 }])
  .jpeg({ quality: 85 }).toFile(`${OUT}/preview.jpg`);
console.log('done');

// Google Play feature graphic 1024x500: the same sunset scene, wide, with the name
if (process.argv[3]) {
  const fg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">${defs}
  <rect width="1024" height="500" fill="url(#sky)"/>
  <g transform="translate(330 -150) scale(0.62)">
    <circle cx="512" cy="560" r="330" fill="url(#glow)"/>
    <circle cx="512" cy="560" r="196" fill="url(#sun)"/>
    <path d="${ROCKS.slice(GROUND.length)}" fill="#16100D"/>
  </g>
  <path d="${GROUND}" fill="#16100D" transform="translate(0 -140) scale(1 0.62)"/>
  <rect y="470" width="1024" height="30" fill="#16100D"/>
  <text x="60" y="150" font-family="Segoe UI, Arial" font-weight="700" font-size="64" fill="#F5EBDD">Rouh Tassili</text>
  <text x="62" y="200" font-family="Segoe UI, Arial" font-size="28" fill="#E9CDAB">Tassili n'Ajjer · Djanet</text>
  <text x="62" y="240" font-family="Segoe UI, Arial" font-size="22" fill="#DCCFBE">360° tours · rock art · offline map</text>
  <text x="62" y="300" font-family="Segoe UI, Arial" font-weight="700" font-size="44" fill="#E9CDAB">روح التاسيلي</text>
</svg>`);
  await sharp(fg).png().toFile(process.argv[3]);
  console.log('feature');
}
