/**
 * Flat illustrations for the "Essentials" cards, drawn as SVG strings (rendered with SvgXml),
 * in the app's desert palette: a pale sand sky on a torn-paper shape, ochre ground, Tuareg indigo.
 * viewBox 300×240.
 */
const SKY = '#F3DFC4';
const CLOUD = '#FFF8EE';
const GROUND = '#EBA877';
const DEEP = '#B5562C';
const OCHRE = '#E08A57';
const INDIGO = '#3F4C8F';
const INDIGO_LT = '#6E7BC0';
const TEAL = '#4E9E8B';
const TEAL_LT = '#8CC7B6';
const CREAM = '#FBF3E6';
const INK = '#2A1C15';
const SKIN = '#9A6544';

const paper = `<path d="M16 18 C90 12 200 10 286 8 L294 222 C200 228 100 230 10 232 Z" fill="${SKY}"/>`;
const ground = (y = 172) => `<path d="M12 ${y} C100 ${y - 8} 200 ${y - 10} 293 ${y - 12} L294 222 C200 228 100 230 10 232 Z" fill="${GROUND}"/>`;
const cloud = (x: number, y: number, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 H52 C56 -8 50 -16 42 -14 C40 -26 24 -30 16 -20 C8 -24 0 -16 4 -8 C0 -8 -2 -4 0 0 Z" fill="${CLOUD}"/>`;
const plane = (x: number, y: number, s = 1, r = -14) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${TEAL}">
    <path d="M0 0 C10 -6 50 -8 66 -4 C72 -2 72 4 66 5 C50 8 10 6 0 0 Z"/>
    <path d="M24 -2 L40 -24 L48 -24 L40 -2 Z M26 4 L40 24 L48 24 L40 4 Z" fill="${TEAL_LT}"/>
    <path d="M2 -1 L-6 -14 L2 -14 L10 -2 Z"/>
    <path d="M44 -2 H60" stroke="${CREAM}" stroke-width="2" stroke-dasharray="3 3"/>
  </g>`;
const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 240">${paper}${body}</svg>`;

/** Arriving: Djanet's airport, a plane overhead and a 4×4 waiting. */
const arrive = svg(`
  ${cloud(40, 70, 1.1)}${cloud(190, 52, 0.8)}
  ${plane(60, 42, 0.9)}
  ${ground(168)}
  <rect x="234" y="44" width="14" height="124" fill="${INDIGO}"/>
  <rect x="224" y="30" width="34" height="18" rx="2" fill="${INDIGO}"/>
  <rect x="228" y="34" width="26" height="7" fill="${CREAM}"/>
  <path d="M232 34 V41 M238 34 V41 M244 34 V41 M250 34 V41" stroke="${INDIGO}" stroke-width="2"/>
  <path d="M241 30 V16" stroke="${INDIGO}" stroke-width="2.5"/>
  <rect x="62" y="104" width="168" height="64" fill="${CREAM}"/>
  <path d="M62 104 h168 v-8 h-10 v4 h-10 v-4 h-10 v4 h-10 v-4 h-10 v4 h-10 v-4 h-10 v4 h-10 v-4 h-10 v4 h-10 v-4 h-10 v4 h-10 v-4 h-10 v4 h-10 v-4 h-10 v4 h-10 v-4 h-8 z" fill="${CREAM}"/>
  <path d="M62 112 H230" stroke="${OCHRE}" stroke-width="3"/>
  ${[80, 108, 164, 192].map((x) => `<path d="M${x} 168 V138 C${x} 128 ${x + 18} 128 ${x + 18} 138 V168 Z" fill="${DEEP}"/>`).join('')}
  <path d="M132 168 V132 C132 118 160 118 160 132 V168 Z" fill="${INDIGO}"/>
  <path d="M134 120 C140 116 152 116 158 120" stroke="${OCHRE}" stroke-width="3" fill="none"/>
  <g transform="translate(28 162)">
    <path d="M4 34 V20 C4 14 8 12 14 12 L32 10 L44 -6 H86 C92 -6 96 -2 98 4 L104 14 C110 14 112 18 112 22 V34 Z" fill="${TEAL}"/>
    <path d="M48 -1 L38 11 H66 V-1 Z M70 -1 V11 H96 L90 -1 Z" fill="${CREAM}"/>
    <rect x="106" y="0" width="10" height="26" rx="5" fill="${INK}"/>
    <path d="M4 24 H112" stroke="${TEAL_LT}" stroke-width="3"/>
    <rect x="46" y="-12" width="44" height="6" rx="2" fill="${INK}"/>
    <circle cx="28" cy="36" r="11" fill="${INK}"/><circle cx="28" cy="36" r="5" fill="${CREAM}"/>
    <circle cx="88" cy="36" r="11" fill="${INK}"/><circle cx="88" cy="36" r="5" fill="${CREAM}"/>
  </g>
`);

/** Travel guide: a traveller with a backpack and suitcase, and a Tuareg guide. */
const guide = svg(`
  ${cloud(30, 58, 1)}${cloud(206, 44, 0.9)}
  <path d="M12 150 C60 120 110 132 150 146 C190 128 240 116 293 132 V222 L10 232 Z" fill="${OCHRE}" opacity="0.55"/>
  ${ground(178)}
  <g transform="translate(70 62)">
    <path d="M14 30 C6 32 4 40 4 52 V80 H22 Z" fill="${DEEP}"/>
    <rect x="12" y="76" width="9" height="70" rx="3" fill="${SKIN}"/>
    <rect x="28" y="76" width="9" height="70" rx="3" fill="${SKIN}"/>
    <path d="M10 140 H22 V150 H6 Z M26 140 H38 V150 H24 Z" fill="${INK}"/>
    <path d="M8 74 H42 L40 98 H10 Z" fill="${INDIGO}"/>
    <path d="M10 30 C10 26 14 24 25 24 C36 24 40 26 40 30 L44 78 H6 Z" fill="${OCHRE}"/>
    <path d="M40 34 L54 62 L50 66 L36 44 Z" fill="${SKIN}"/>
    <circle cx="25" cy="12" r="11" fill="${SKIN}"/>
    <path d="M10 6 C14 -6 36 -6 40 6 Z M6 6 H44 V9 H6 Z" fill="${CREAM}"/>
    <path d="M18 30 L25 46 L32 30" stroke="${CREAM}" stroke-width="3" fill="none"/>
  </g>
  <g transform="translate(118 118)">
    <path d="M6 0 V-14 H10 V0" stroke="${INK}" stroke-width="3" fill="none"/>
    <rect x="0" y="0" width="22" height="34" rx="4" fill="${TEAL}"/>
    <path d="M6 6 V28 M16 6 V28" stroke="${TEAL_LT}" stroke-width="3"/>
    <circle cx="5" cy="38" r="3" fill="${INK}"/><circle cx="17" cy="38" r="3" fill="${INK}"/>
  </g>
  <g transform="translate(176 46)">
    <path d="M60 4 V160" stroke="${DEEP}" stroke-width="4" stroke-linecap="round"/>
    <path d="M14 34 C14 28 20 26 30 26 C40 26 46 28 46 34 L54 160 H6 Z" fill="${INDIGO}"/>
    <path d="M22 40 L30 120 L38 40" stroke="${INDIGO_LT}" stroke-width="3" fill="none"/>
    <path d="M44 44 L60 70 L56 74 L40 54 Z" fill="${INDIGO}"/>
    <circle cx="58" cy="72" r="4" fill="${SKIN}"/>
    <path d="M10 160 H24 V166 H8 Z M34 160 H48 V166 H32 Z" fill="${INK}"/>
    <path d="M17 14 C17 0 43 0 43 14 V30 C36 34 24 34 17 30 Z" fill="${INDIGO}"/>
    <rect x="21" y="14" width="18" height="5" rx="2" fill="${SKIN}"/>
    <path d="M19 9 C24 3 36 3 41 9" stroke="${INDIGO_LT}" stroke-width="3" fill="none"/>
  </g>
`);

/** Visa: a passport and a boarding pass over the map of Algeria, Djanet pinned in the south-east. */
const visa = svg(`
  ${cloud(200, 50, 0.9)}${cloud(218, 214, 0.8)}
  <path d="M44 40 L120 30 L150 50 L158 92 L196 118 L214 160 L176 206 L150 214 L120 186 L70 150 L52 112 L56 74 Z" fill="${OCHRE}" opacity="0.45"/>
  <path d="M78 78 C110 120 150 160 192 168" stroke="${DEEP}" stroke-width="2.5" stroke-dasharray="5 6" fill="none"/>
  <circle cx="78" cy="78" r="5" fill="${DEEP}"/>
  <path d="M188 154 C188 144 204 144 204 154 C204 164 196 170 196 176 C196 170 188 164 188 154 Z" fill="${DEEP}"/>
  <circle cx="196" cy="154" r="3" fill="${CREAM}"/>
  <g transform="translate(92 40) rotate(8)">
    <rect x="-16" y="8" width="70" height="104" rx="4" fill="${CREAM}"/>
    <path d="M-8 24 H40 M-8 34 H30 M-8 92 H40" stroke="${OCHRE}" stroke-width="3"/>
    <rect x="0" y="0" width="86" height="118" rx="6" fill="${INDIGO}"/>
    <circle cx="43" cy="52" r="22" fill="none" stroke="${CREAM}" stroke-width="3"/>
    <ellipse cx="43" cy="52" rx="10" ry="22" fill="none" stroke="${CREAM}" stroke-width="2.5"/>
    <path d="M21 52 H65 M25 40 H61 M25 64 H61" stroke="${CREAM}" stroke-width="2.5"/>
    <path d="M24 92 H62 M30 100 H56" stroke="${CREAM}" stroke-width="3" stroke-linecap="round"/>
  </g>
  ${plane(36, 214, 0.9, -16)}
`);

/** About the Tassili: Tuareg man and woman before a ksar, palms, rock pillars and the sun. */
const about = svg(`
  ${cloud(40, 54, 0.9)}${cloud(126, 40, 0.7)}
  <circle cx="246" cy="52" r="18" fill="${OCHRE}"/>
  ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path transform="rotate(${a} 246 52)" d="M246 24 V16" stroke="${OCHRE}" stroke-width="4" stroke-linecap="round"/>`).join('')}
  <path d="M20 176 V110 L28 104 L26 96 L44 94 L46 102 L40 108 V176 Z" fill="${DEEP}" opacity="0.8"/>
  <path d="M46 176 V128 L52 122 L64 122 L66 130 L62 136 V176 Z" fill="${DEEP}" opacity="0.65"/>
  <g fill="${DEEP}">
    <path d="M196 176 V112 H202 V104 H210 V112 H222 V104 H230 V112 H242 V104 H250 V112 H262 V104 H270 V112 H276 V176 Z"/>
    <path d="M204 176 V96 H210 V88 H216 V96 H220 V176 Z" opacity="0.85"/>
  </g>
  <g fill="${CREAM}"><rect x="232" y="126" width="8" height="12"/><rect x="252" y="126" width="8" height="12"/><path d="M234 176 V156 C234 148 248 148 248 156 V176 Z"/></g>
  ${[[216, 120], [284, 126]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 64 C2 40 -2 20 2 0" stroke="${DEEP}" stroke-width="5" fill="none"/><path d="M2 0 C-10 -8 -22 -4 -26 6 C-14 -2 -6 0 2 2 C-6 -10 -2 -20 8 -22 C4 -12 6 -6 4 0 C14 -10 26 -8 30 0 C20 -4 10 -2 4 2 C16 4 22 12 20 20 C12 10 6 6 2 4 Z" fill="${TEAL}"/></g>`).join('')}
  ${ground(176)}
  <g transform="translate(86 60)">
    <path d="M14 34 C14 28 20 26 30 26 C40 26 46 28 46 34 L54 150 H6 Z" fill="${CREAM}"/>
    <path d="M30 30 V150" stroke="${OCHRE}" stroke-width="2"/>
    <path d="M46 40 L58 76 L52 78 L42 52 Z" fill="${CREAM}"/>
    <path d="M10 150 H24 V156 H8 Z M34 150 H48 V156 H32 Z" fill="${INK}"/>
    <path d="M17 14 C17 0 43 0 43 14 V30 C36 34 24 34 17 30 Z" fill="${INDIGO}"/>
    <rect x="21" y="14" width="18" height="5" rx="2" fill="${SKIN}"/>
  </g>
  <g transform="translate(140 66)">
    <path d="M12 28 C12 22 18 20 28 20 C38 20 44 22 44 28 L52 144 H4 Z" fill="${DEEP}"/>
    <path d="M10 26 C2 50 0 90 4 144 H16 C10 100 12 60 22 26 Z" fill="${OCHRE}"/>
    <path d="M44 30 L60 4 L64 8 L50 36 Z" fill="${DEEP}"/>
    <circle cx="62" cy="4" r="5" fill="${SKIN}"/>
    <path d="M8 144 H22 V150 H6 Z M32 144 H46 V150 H30 Z" fill="${INK}"/>
    <circle cx="28" cy="10" r="11" fill="${SKIN}"/>
    <path d="M14 14 C12 -6 44 -6 42 14 C42 22 46 26 46 30 C38 22 18 22 10 30 C10 26 14 22 14 14 Z" fill="${OCHRE}"/>
    <path d="M22 36 C26 42 30 42 34 36" stroke="${CREAM}" stroke-width="2.5" fill="none"/>
    <circle cx="28" cy="44" r="3" fill="${CREAM}"/>
  </g>
`);

export const ESSENTIAL_ART = { arrive, guide, visa, about } as const;
export type EssentialArt = keyof typeof ESSENTIAL_ART;
