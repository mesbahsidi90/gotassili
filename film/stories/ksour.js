/* The ksour of Djanet. Oral accounts by the Tighorfit association, reported by Horizons (Aug 2025), Ultra Algeria and Essayahi (Mar 2024). */
STORY = {
  text: {
    ar: {
      title: 'قصور جانت', sub: 'بدأت بغرفة واحدة',
      c: ['قبل نحو تسعة قرون، كما يروي أهل جانت،\nبنى جدّهم عبدو بن زيد غرفةً على مكان مرتفع.',
        'سُمّيت «تيغورفيت»، أي البيت الصغير.\nثم نزلت البيوت من حولها درجةً بعد درجة.',
        'جدران من الحجر والطين، وسقوف من النخيل.\nفي الشتاء يسكنون القصر، وفي الصيف البساتين.',
        'وصارت القصور ثلاثة: أجاهيل وأزلواز،\nوبينهما الميهان، «الميزان» بين كفّتيه.',
        'من الأبراج راقب الحرّاس الصحراء،\nوعلى السطوح جفّ التمر، مؤونة العام.',
        'وفي كل عاشوراء، يلتقي أهل أزلواز والميهان\nفي السبيبة: سيوف وطبول، ولا حرب.',
        'مرّ الزمن، وتهدّم كثير من البيوت.\nومنذ 2018، صارت القصور تراثًا وطنيًا محميًا.'],
      end: 'وما زالت الغرفة الأولى في الأعلى.', note: 'رسوم تخيّلية مبنية على روايات أهل جانت ومصادر صحفية',
    },
    fr: {
      title: 'Les ksour de Djanet', sub: 'Tout commença par une seule pièce', size: 104,
      c: ['Il y a environ neuf siècles, racontent les gens de Djanet,\nleur ancêtre Abdou ben Zaïd bâtit une pièce sur une hauteur.',
        'On l’appela « Tighorfit », la petite maison.\nPuis d’autres maisons descendirent tout autour, marche après marche.',
        'Des murs de pierre et de terre, des toits de palmier.\nL’hiver, on vit au ksar ; l’été, dans les jardins.',
        'Les ksour furent bientôt trois : Adjahil, Azelouaz,\net entre eux El Mihan, « la balance » entre ses plateaux.',
        'Du haut des tours, des gardiens veillaient sur le désert.\nSur les toits séchaient les dattes, réserve de l’année.',
        'À chaque Achoura, Azelouaz et El Mihan se retrouvent\npour la Sebiba : des épées, des tambours, et pas de guerre.',
        'Le temps a passé, bien des maisons se sont écroulées.\nDepuis 2018, les ksour sont un patrimoine national protégé.'],
      end: 'Et la première pièce est toujours là-haut.', note: 'Dessins imaginés d’après les récits des habitants et la presse',
    },
    en: {
      title: 'The ksour of Djanet', sub: 'It began with a single room', size: 104,
      c: ['Some nine centuries ago, the people of Djanet say,\ntheir ancestor Abdou ben Zaid built a room on a height.',
        'They called it “Tighorfit”, the little house.\nThen other houses stepped down around it, one by one.',
        'Walls of stone and earth, roofs of palm.\nWinter was spent in the ksar, summer in the gardens.',
        'Soon there were three ksour: Adjahil, Azelouaz,\nand between them El Mihan, “the scales” in balance.',
        'From the towers, guards watched the desert.\nOn the roofs, dates dried: food for the whole year.',
        'Every Ashura, Azelouaz and El Mihan meet\nat the Sebiba: swords, drums, and no war.',
        'Time passed, and many houses fell.\nSince 2018, the ksour are protected national heritage.'],
      end: 'And the first room is still up there.', note: 'Imagined drawings, based on local accounts and press sources',
    },
  },
  len: [7, 10, 10, 10, 11, 10, 10, 11, 8], quiet: [1, 5, 7, 8],
  scenes: () => [
    { bg: 'red', draw(t) {
      reveal(ease(t / 2.6), 60, 330, 1160, 240, () => { at(980, 556, 0.62, () => ksar({ rows: 5 })); for (let i = 0; i < 4; i++) at(120 + i * 92, 556, 0.9 + (i % 2) * 0.15, () => palm(110, t, i)); });
      at(520 + t * 9, 556, 1.1, () => tuareg({ p: t * 3, hold: 'staff' }));
    } },
    { bg: 'day', draw(t) { // one man, one room, on the height
      sun(1050, 420 - t * 13, 44, '#D9773F', t * 0.4);
      poly([[-20, 720], [-20, 560], [180, 530], [380, 430], [560, 330], [760, 322], [900, 400], [1080, 510], [1300, 548], [1300, 720]], '#8E5030');
      const n = Math.floor(clamp((t - 1.5) / 5.5) * 24); // stone upon stone
      for (let i = 0; i < n; i++) { const row = Math.floor(i / 6), x = 612 + (i % 6) * 21 + (row % 2) * 4; poly([[x, 330 - row * 21], [x + 1, 311 - row * 21], [x + 20, 312 - row * 21], [x + 20, 330 - row * 21]], ['#A85A33', '#B9713F', '#96502C'][i % 3]); }
      if (t > 7.2) { g.globalAlpha = clamp(t - 7.2); house(674, 332, 136, 88, '#E4B983'); g.globalAlpha = 1; }
      const q = Math.min(t, 7) * 5; at(545, 340, 1.25, () => tuareg({ walk: false, arm: [30 + sin(q) * 7, -72 + cos(q) * 12] }));
    } },
    { bg: 'day', draw(t) { // the houses step down
      sun(180, 140, 34, OCHRE, t); ground(GY + 6, '#B9713F');
      at(640, 556, 1.32, () => ksar({ rows: 5, k: 0.05 + 0.95 * clamp(t / 7) }));
      at(120 + t * 14, 566, 1.35, () => tuareg({ p: t * 4 })); at(1180 - t * 14, 566, 1.3, () => tuareg({ p: t * 4 + 1, veil: DARK, robe: '#D9C08E' }), true);
    } },
    { bg: 'pale', draw(t) { // winter in the ksar, summer in the gardens
      sun(1010, 130, 38, OCHRE, t); ground(GY + 4, '#C98B55', 4);
      at(290, 552, 0.95, () => ksar({ rows: 5 }));
      const r = rng(4); for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) { const u = (t * 0.22 + k / 6 + i * 0.1) % 1; g.globalAlpha = 0.3 * (1 - u); dot(215 + i * 75 + sin(u * 6 + i) * 10, 330 - u * 170 + i % 2 * 30, 7 + u * 13, '#7A5A48'); } g.globalAlpha = 1;
      for (let i = 0; i < 6; i++) at(800 + i * 82, 552 + (i % 2) * 6, 1.15 + (i % 3) * 0.14, () => palm(118, t, i));
      for (let i = 0; i < 9; i++) { const x = 790 + i * 50; line([[x, 562], [x - 7, 546]], 4, '#5E6B3A'); line([[x, 562], [x + 7, 546]], 4, '#5E6B3A'); }
      for (let i = 0; i < 4; i++) at(420 + i * 70 + t * 20, 566, i === 2 ? 0.95 : 1.15, () => tuareg({ p: t * 4 + i, robe: i % 2 ? '#7E3A20' : WHITE, veil: i % 2 ? DARK : BLUE }));
    } },
    { bg: 'red', draw(t) { // three ksour, and the scales
      ground(GY, '#9A4E2A', 5);
      const a = ease(t / 1.6), b = ease((t - 1.2) / 1.6), c = ease((t - 3) / 1.8);
      if (a > 0) at(200, 548, 0.62, () => ksar({ rows: 4, k: a, seed: 8 })); if (b > 0) at(1080, 548, 0.62, () => ksar({ rows: 4, k: b, seed: 21 })); if (c > 0) at(640, 548, 0.8, () => ksar({ rows: 5, k: c }));
      const k = ease((t - 4.6) / 1.6); if (k > 0) { const w = sin((t - 4.6) * 1.9) * 0.2 * Math.exp(-(t - 4.6) * 0.45), L = 440 * k, ex = cos(w) * L, ey = sin(w) * L;
        line([[640, 262], [640, 110]], 7, WHITE); line([[640 - ex, 118 - ey], [640 + ex, 118 + ey]], 7, WHITE); dot(640, 112, 11, WHITE);
        for (const s of [-1, 1]) { const x = 640 + s * ex, y = 118 + s * ey; line([[x, y], [x - 62, y + 112]], 3, WHITE); line([[x, y], [x + 62, y + 112]], 3, WHITE); poly([[x - 78, y + 110], [x + 78, y + 110], [x + 46, y + 134], [x - 46, y + 134]], WHITE); } }
    } },
    { bg: 'day', draw(t) { // the tower and the roofs
      pillars(t * 4, 470, 0.4, '#D3A877', 33, 14, 210); poly([[-20, 720], [-20, 474], [420, 452], [820, 396], [1300, 376], [1300, 720]], '#D9A66F');
      for (let i = 0; i < 4; i++) at(980 + i * 74 - t * 9, 388 + (3 - i) * 2, 0.42, () => camel({ p: t * 4 + i, load: i % 2 > 0, col: RED }), true);
      poly([[150, 720], [166, 220], [150, 206], [172, 206], [176, 192], [196, 206], [330, 206], [346, 192], [352, 206], [374, 206], [358, 220], [374, 720]], '#A85A33');
      for (const y of [300, 400]) poly([[250, y], [250, y - 30], [272, y - 30], [272, y]], '#4A2416');
      at(262, 210, 1.15, () => tuareg({ walk: false, hold: 'staff', arm: [30, -64 + sin(t * 1.2) * 3] }));
      house(620, 600, 330, 120, '#C98B55'); house(1010, 610, 380, 150, '#B9713F'); // roofs with drying dates
      const r = rng(12); for (let i = 0; i < 120; i++) { const one = i % 2, x = one ? 500 + r() * 240 : 880 + r() * 260, y = (one ? 474 : 454) - r() * 9; if (r() < clamp(t / 5) * 1.05) dot(x, y, 5, ['#7A3A1C', '#9A4E22', '#5C2A16'][i % 3]); }
      at(800, 612, 1.35, () => tuareg({ walk: false, robe: '#D9C08E', arm: [30, -88 + sin(t * 2.4) * 10] }));
    } },
    { bg: 'red', draw(t) { // Sebiba: two lines that dance towards each other
      ground(GY + 6, '#9A4E2A', 5); at(110, 540, 0.42, () => ksar({ rows: 4, seed: 8 })); at(1170, 540, 0.42, () => ksar({ rows: 5 }));
      const go = ease(t / 6) * 95, up = (i) => -84 - Math.abs(sin(t * 3.2 + i * 0.5)) * 26;
      for (let i = 0; i < 3; i++) { const h = Math.abs(sin(t * 3.2 + i * 0.5)) * 9; at(205 + i * 78 + go, 566 - h, 1.35, () => tuareg({ p: t * 3.2 + i, hold: 'sword', arm: [30, up(i)], robe: i % 2 ? '#2D3F63' : WHITE, veil: i % 2 ? WHITE : BLUE })); at(1075 - i * 78 - go, 566 - h, 1.35, () => tuareg({ p: t * 3.2 + i, hold: 'sword', arm: [30, up(i + 1)], robe: i % 2 ? '#7E3A20' : '#E8D3A6', veil: DARK }), true); }
      for (const [x, f] of [[560, false], [640, false], [722, true]]) at(x, 562, 1.35, () => woman({ p: t * 6.4 + x, drum: true, robe: x === 640 ? '#5A2A2A' : '#3A2340' }), f);
    } },
    { bg: 'night', draw(t) { // houses fall; then hands come back
      const k = ease((t - 5) / 4); sun(1000, 330 - k * 170, 52, '#D9773F', t * 0.3); ground(GY + 6, '#8E5030');
      at(600, 556, 1.28, () => ksar({ rows: 5, ruin: 0.62 * ease(t / 3.4) * (1 - k * 0.65), tone: ['#A8703F', '#96592F', '#B98352'] }));
      const r = rng(31); for (let i = 0; i < 26; i++) { const u = (t * 0.3 + r()) % 1, x = 260 + r() * 700; g.globalAlpha = 0.35 * (1 - k) * (1 - u); dot(x + u * 60, 540 - u * 90, 5 + u * 16, SAND); } g.globalAlpha = 1;
      if (k > 0) { g.globalAlpha = k; const q = t * 4; at(1010, 566, 1.35, () => tuareg({ walk: false, arm: [30, -70 + sin(q) * 12] }), true); at(180, 566, 1.35, () => tuareg({ walk: false, robe: '#D9C08E', veil: DARK, arm: [30, -70 + cos(q) * 12] })); g.globalAlpha = 1; }
    } },
    { bg: 'red', draw(t) { reveal(ease(t / 2), 60, 330, 1160, 260, () => { at(640, 570, 0.62, () => ksar({ rows: 5 })); at(250, 570, 0.45, () => ksar({ rows: 4, seed: 8 })); at(1030, 570, 0.45, () => ksar({ rows: 4, seed: 21 })); for (const x of [430, 470, 820, 862]) at(x, 572, 0.8, () => palm(100, t, x)); }); } },
  ],
};
