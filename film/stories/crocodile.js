/* The crocodiles of the Tassili. Brito et al. 2011 (PMC3045445): Iherir-Imihrou until the 1920s, one killed in 1946 by a villager's account, shy animals.
   Duveyrier's Tuareg informants (1860s): Mém. Soc. Hist. Nat. Afrique du Nord 4. 1924: Wikipedia fr, ennedi.fr. Iherir: Ramsar site 1057 (2001). */
STORY = {
  text: {
    ar: {
      title: 'آخر تمساح', sub: 'في قلب الصحراء',
      c: ['حين كانت الصحراء خضراء،\nسبحت التماسيح في أنهارها وبحيراتها.',
        'ثم قلّ المطر، وجفّت الأنهار.\nواختفت التماسيح من معظم الصحراء.',
        'لكن بعضها بقي في التاسيلي،\nفي برك إهرير وإميهرو، بين جدران الصخر.',
        'عرفها الطوارق جيّدًا،\nوحدّثوا عنها رحّالة القرن التاسع عشر.',
        'لم تكن وحوشًا تطارد الناس.\nكانت خجولة: ترى إنسانًا، فتغوص.',
        'سنة 1924، قُتل واحد منها في وادي إهرير.\nوقال رجل من القرية إنه قتل آخر سنة 1946.',
        'ما زال الماء في إهرير، وهو موقع محمي\nباتفاقية رامسار منذ 2001. أما التماسيح فلم تعد.'],
      end: 'ما يضيع من الصحراء لا يعود.', note: 'رسوم تخيّلية مبنية على مصادر علمية وتاريخية',
    },
    fr: {
      title: 'Le dernier crocodile', sub: 'Au cœur du Sahara', size: 104,
      c: ['Quand le Sahara était vert,\ndes crocodiles nageaient dans ses rivières et ses lacs.',
        'Puis la pluie se fit rare et les rivières s’asséchèrent.\nLes crocodiles disparurent de presque tout le désert.',
        'Mais quelques-uns restèrent au Tassili, dans les\nvasques d’Iherir et d’Imihrou, entre les parois de roche.',
        'Les Touaregs les connaissaient bien,\net ils en parlèrent aux voyageurs du XIXe siècle.',
        'Ce n’étaient pas des monstres à la poursuite des hommes.\nIls étaient craintifs : à la vue de quelqu’un, ils plongeaient.',
        'En 1924, l’un d’eux fut tué dans la vallée d’Iherir.\nUn homme du village dit en avoir tué un autre en 1946.',
        'L’eau est toujours là, protégée par la convention\nde Ramsar depuis 2001. Les crocodiles, eux, ne sont pas revenus.'],
      end: 'Ce que le désert perd ne revient pas.', note: 'Dessins imaginés d’après des sources scientifiques et historiques',
    },
    en: {
      title: 'The last crocodile', sub: 'In the heart of the Sahara', size: 112,
      c: ['When the Sahara was green,\ncrocodiles swam in its rivers and lakes.',
        'Then the rain grew rare, and the rivers dried up.\nCrocodiles vanished from most of the desert.',
        'But a few stayed on in the Tassili, in the pools\nof Iherir and Imihrou, between walls of rock.',
        'The Tuareg knew them well,\nand told the travellers of the 19th century about them.',
        'They were not monsters hunting people.\nThey were shy: at the sight of anyone, they dived.',
        'In 1924, one was killed in the valley of Iherir.\nA man from the village said he killed another in 1946.',
        'The water is still there, protected by the Ramsar\nConvention since 2001. The crocodiles never came back.'],
      end: 'What the desert loses does not return.', note: 'Imagined drawings, based on scientific and historical sources',
    },
  },
  len: [7, 9, 10, 10, 9, 10, 11, 12, 8], quiet: [2, 5, 6, 7, 8],
  scenes: () => {
    const WATER = '#3F6B70', DEEP = '#2C4E55', GREEN = '#5E6B3A';
    /** Crocodile facing right, belly at 0, about 230 long. */
    const croc = ({ p = 0, jaw = 0, col = RED, legs = true }) => {
      const w = (x) => sin(p - x * 0.022) * clamp((-x - 20) / 90) * 13;
      if (legs) for (const [x, k] of [[-38, 0], [-24, 2], [38, 1], [52, 3]]) { const s = sin(p + k * 1.6) * 6; line([[x, -12], [x - 8 + s, 2], [x + 4 + s, 9]], 7, col); }
      poly([[-150, -8 + w(-150)], [-110, -20 + w(-110)], [-60, -28 + w(-60)], [-10, -33], [40, -31], [62, -27], [70, -33], [80, -30], [84, -24], [128, -17 - jaw], [130, -12 - jaw], [84, -14], [84, -11], [126, -7 + jaw * 0.4], [122, -2 + jaw * 0.4], [70, 0], [10, 3], [-50, 0], [-105, -6 + w(-105)]], col);
      for (let x = -118; x < 40; x += 17) { const y = x < -60 ? -20 - (x + 110) * 0.16 : -29; poly([[x - 6, y + w(x)], [x, y - 9 + w(x)], [x + 6, y + w(x)]], col); }
      dot(74, -27, 3, SAND); if (jaw > 3) for (let x = 92; x < 124; x += 9) poly([[x, -15 - jaw * (x - 84) / 44], [x + 3, -9 - jaw * (x - 84) / 44], [x + 6, -15 - jaw * (x - 84) / 44]], WHITE);
    };
    const pool = (x, y, w, h, t) => { g.fillStyle = DEEP; g.beginPath(); g.ellipse(x, y + 4, w + 8, h + 5, 0, 0, 7); g.fill(); g.fillStyle = WATER; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(x, y, w - 8, h - 4, 0, 0, 7); g.clip(); for (let i = 0; i < 11; i++) { const yy = y - h + (i + 0.5) * h * 2 / 11, xx = x + sin(i * 4 + t * 0.7) * w * 0.55; line([[xx - w * 0.12, yy], [xx, yy - 3], [xx + w * 0.12, yy]], 2.5, '#8FB0A6'); } g.restore(); };
    const ring = (x, y, r, a) => { if (a <= 0) return; g.globalAlpha = a; g.strokeStyle = '#CFE0D2'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, r, r * 0.26, 0, 0, 7); g.stroke(); g.globalAlpha = 1; };
    const reeds = (x, y, n, t, seed = 0) => { for (let i = 0; i < n; i++) { const b = sin(t + i + seed) * 4, h = 44 + (i * 17 % 30); line([[x + i * 11, y], [x + i * 11 + b * 0.5, y - h * 0.6], [x + i * 11 + b * 1.6, y - h]], 3.5, GREEN); } };
    const cliffs = () => { poly([[-20, 720], [-20, 60], [120, 80], [150, 170], [240, 190], [262, 330], [330, 360], [350, 470], [420, 500], [420, 720]], '#A85A33'); poly([[1300, 720], [1300, 40], [1150, 70], [1130, 190], [1040, 210], [1010, 340], [950, 370], [930, 470], [870, 500], [870, 720]], '#9A4E2A'); for (const [a, b, c] of [[-20, 230, 130], [-20, 236, 300], [1050, 1300, 150], [1000, 1300, 290]]) line([[a, c], [(a + b) / 2, c + 8], [b, c + 2]], 3, '#7E3A20'); };
    return [
      { bg: 'red', draw(t) { reveal(ease(t / 2.8), 60, 360, 1160, 220, () => at(620, 540, 2.5, () => croc({ p: t * 1.6, jaw: 6 + sin(t * 1.4) * 5 }))); reeds(110, 556, 9, t); reeds(1080, 556, 8, t, 4); } },
      { bg: 'pale', draw(t) { // green Sahara
        sun(1080, 130, 38, OCHRE, t); reveal(ease(t / 2), 0, 120, 1280, 330, () => { line([[-20, 400], [1300, 392]], 4, OCHRE); at(130, 398, 2, giraffe.bind(0, RED)); at(420, 398, 1.3, cow.bind(0, OCHRE)); at(560, 398, 1.1, cow.bind(0, RED)); at(960, 398, 1.25, archer.bind(0, DARK), true); });
        poly([[-20, 440], [320, 426], [700, 440], [1300, 424], [1300, 720], [-20, 720]], WATER); for (let i = 0; i < 14; i++) { const x = (i * 131 + t * 26) % 1360 - 40, y = 456 + (i * 37) % 110; line([[x, y], [x + 34, y - 4], [x + 68, y]], 3, '#8FB0A6'); }
        at(330 + t * 26, 512, 1.5, () => croc({ p: t * 4, col: '#7E3A20', legs: false })); at(900 - t * 20, 560, 1.2, () => croc({ p: t * 4 + 2, col: DARK, legs: false }), true); reeds(20, 446, 12, t); reeds(1130, 440, 12, t, 5);
      } },
      { bg: 'day', draw(t) { // the river dries
        const k = ease((t - 0.8) / 7); sun(640, 130, 44 + k * 26, '#D9773F', t); poly([[-20, 410], [1300, 400], [1300, 720], [-20, 720]], '#D9A66F');
        const r = rng(8); g.globalAlpha = k; for (let i = 0; i < 26; i++) { let x = r() * W, y = 430 + r() * 130; const p = [[x, y]]; for (let j = 0; j < 4; j++) p.push([(x += (r() - 0.4) * 70), (y += (r() - 0.5) * 34)]); line(p, 3, '#8E5030'); } g.globalAlpha = 1;
        const w = 690 * (1 - k) + 50, h = 84 * (1 - k) + 9; pool(640, 490, w, h, t); g.globalAlpha = clamp(1.25 - k * 1.25); at(400, 480, 1.2, () => croc({ p: t * 3, col: '#7E3A20', legs: false })); at(880, 510, 1, () => croc({ p: t * 3 + 2, col: DARK, legs: false }), true); g.globalAlpha = 1;
        for (let i = 0; i < 3; i++) at(190 + i * 440, 420 + (i % 2) * 6, 1.25, () => { line([[0, 0], [3, -46], [-3, -78]], 7, '#7E4A2A'); const l = 1 - k; for (const s of [-1, 1]) { line([[0, -50], [s * 30, -84]], 4, '#7E4A2A'); if (l > 0.05) { dot(s * 30, -88, 24 * l, GREEN); } } if (l > 0.05) dot(-3, -92, 27 * l, GREEN); });
      } },
      { bg: 'red', draw(t) { // hidden pools in the canyon
        sun(640, 120, 30, WHITE, t); cliffs(); poly([[400, 470], [890, 470], [1000, 720], [280, 720]], '#C48A58'); pool(645, 520, 260, 58, t); reeds(392, 530, 7, t); reeds(850, 530, 6, t, 3);
        const x = 520 + t * 17; at(x, 524, 0.95, () => croc({ p: t * 3, col: DARK, legs: false })); at(860, 480, 0.8, () => palm(120, t, 3)); at(420, 476, 0.7, () => palm(110, t, 6));
      } },
      { bg: 'night', draw(t) { // told by the fire
        const r = rng(9); for (let i = 0; i < 80; i++) { const x = r() * W, y = r() * 300; g.globalAlpha = clamp(0.45 + 0.5 * sin(t * 1.4 + i)); dot(x, y, 0.8 + r() * 1.8, SAND); } g.globalAlpha = 1; ground(GY, '#8E5030', 4);
        const k = ease((t - 2.4) / 2.6); g.globalAlpha = 0.85; reveal(k, 380, 130, 560, 220, () => at(650, 290, 1.7, () => croc({ p: t * 1.8, jaw: 5, col: SAND }))); g.globalAlpha = 1; // the shape of his words
        const q = 0.9 + sin(t * 7) * 0.1; poly([[612, 556], [622, 520], [640, 462 + 20 * q], [656, 508 + 14 * q], [670, 556]], '#E8863F'); poly([[626, 556], [640, 512 + 10 * q], [656, 556]], '#F4C265'); line([[600, 560], [682, 554]], 7, DARK);
        at(400, 562, 2.1, () => tuareg({ walk: false, arm: [34 + sin(t * 2) * 5, -80 + cos(t * 1.7) * 9] })); at(250, 562, 1.95, () => tuareg({ walk: false, robe: '#2D3F63', veil: WHITE })); at(900, 562, 2, () => person({ kind: 'officer', walk: false, arm: [22, -58 + sin(t * 6) * 2], col: '#7E3A20' }), true); at(1110, 562, 1.6, () => camel({ walk: false, col: OCHRE }));
      } },
      { bg: 'pale', draw(t) { // someone comes; it dives
        ground(430, '#C98B55', 5); pool(700, 516, 470, 78, t); reeds(250, 500, 8, t); reeds(1080, 470, 8, t, 2);
        const d = ease((t - 4.2) / 1.5), x = 130 + Math.min(t, 4) * 24; at(x, 500, 1.7, () => tuareg({ p: t * 4, walk: t < 4, hold: 'staff' }));
        if (d < 1) { g.save(); g.beginPath(); g.rect(0, 0, W, 524); g.clip(); at(760 + d * 60, 512 + d * 74, 1.45, () => { g.rotate(d * 0.25); croc({ p: t * (d > 0 ? 8 : 1.2), col: '#7E3A20', legs: false }); }); g.restore(); }
        for (let i = 0; i < 4; i++) { const u = clamp((t - 4.9 - i * 0.7) / 2.4); ring(800, 524, 30 + u * 240, u > 0 && u < 1 ? (1 - u) * 0.9 : 0); } if (t > 6) for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i / 5) % 1; g.globalAlpha = 1 - u; dot(820 + i * 13, 524 - u * 14, 3 + i % 3, WHITE); } g.globalAlpha = 1;
      } },
      { bg: 'red', draw(t) { // it fades from the rock, like a painting
        const f = ease((t - 2.6) / 6); g.save(); g.globalAlpha = 1 - f * 0.82; at(660, 440, 3, () => croc({ p: 0.6, jaw: 4, col: WHITE })); g.restore();
        const r = rng(77); for (let i = 0; i < 24; i++) { const x = 220 + r() * 840, v = clamp((t - 2 - r() * 4) / 3.2), l = 60 + r() * 190; if (v > 0) { g.globalAlpha = 0.32; const y0 = 345 + (i * 29) % 70; line([[x, y0], [x + 3, y0 + l * v * 0.5], [x - 2, y0 + l * v]], 3 + r() * 3, '#6A3018'); } } g.globalAlpha = 1;
        line([[60, 545], [420, 552], [860, 544], [1220, 550]], 4, RED); at(150, 545, 1.5, () => tuareg({ walk: false, hold: 'staff' })); at(1130, 545, 1.5, () => person({ kind: 'officer', walk: false, col: '#7E3A20', arm: [24, -56] }), true); line([[1096, 470], [1040, 452]], 4, DARK);
      } },
      { bg: 'day', draw(t) { // the pool today
        sun(640, 120, 36, OCHRE, t); cliffs(); poly([[400, 470], [890, 470], [1000, 720], [280, 720]], '#D9A66F'); pool(645, 524, 280, 62, t); reeds(372, 536, 8, t); reeds(850, 534, 8, t, 3); at(880, 486, 1, () => palm(130, t, 3)); at(945, 500, 0.85, () => palm(110, t, 8)); at(410, 482, 0.9, () => palm(120, t, 6));
        for (let i = 0; i < 5; i++) { const u = (t * 0.07 + i / 5) % 1, x = 450 + u * 390, y = 505 + (i * 23) % 46; g.globalAlpha = sin(u * PI) * 0.75; poly([[x + 13, y], [x + 2, y - 5], [x - 10, y], [x - 18, y - 5], [x - 18, y + 5], [x - 10, y], [x + 2, y + 5]], '#1F3A40'); } g.globalAlpha = 1;
        const k = ease((t - 5) / 2) * (1 - ease((t - 8) / 2.5)); if (k > 0) { g.globalAlpha = k * 0.4; at(650, 526, 1.15, () => croc({ p: t * 2, col: WHITE, legs: false })); g.globalAlpha = 1; } // a memory of it
        at(330 + Math.min(t, 5) * 6, 560, 1.4, () => tuareg({ p: t * 3, walk: t < 5 }));
      } },
      { bg: 'red', draw(t) { reveal(ease(t / 2), 60, 420, 1160, 160, () => { at(640, 556, 1.25, () => croc({ p: t, col: RED })); reeds(300, 566, 7, t); reeds(900, 566, 7, t, 4); line([[90, 572], [460, 566], [820, 574], [1190, 568]], 4, RED); }); } },
    ];
  },
};
