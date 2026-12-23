/* The legend of the imzad: Badi 2006, p. 33, quoted in Altralang (Univ. Oran 2). The instrument: UNESCO 2013 (8.COM, 00891). */
STORY = {
  text: {
    ar: {
      title: 'الإمزاد', sub: 'اللحن الذي أوقف الحرب',
      c: ['يُحكى أن قبيلتين في قلب الصحراء\nخرجتا ذات يوم إلى معركة قاتلة.',
        'وقف الرجال وجهًا لوجه، وسيوفهم في أيديهم.\nلم يبقَ بينهم غير الرمل.',
        'وفجأة، سمعوا صوت امرأة تغنّي.\nأخذت غصن تين، فثنته، وشدّت طرفيه بخيط.',
        'هكذا وُلد الإمزاد.\nلانت القلوب، وسقطت السيوف على الرمل.',
        'وجلس المقاتلون حول المرأة،\nوأخذوا يغنّون هم أيضًا.',
        'تلك أسطورة، لكن الإمزاد حقيقي: نصف قرعة\nووتر واحد وقوس. النساء يعزفن، والرجال يغنّون.',
        'منذ 2013، هو في قائمة اليونسكو للتراث،\nوفي تمنراست، تأسست له مدرسة تعلّم عزفه.'],
      end: 'أحيانًا، لحن واحد يكفي.', note: 'أسطورة من التراث الطارقي، والرسوم تخيّلية',
    },
    fr: {
      title: 'L’imzad', sub: 'La mélodie qui arrêta la guerre',
      c: ['On raconte qu’au cœur du Sahara,\ndeux tribus partirent un jour pour un combat mortel.',
        'Les hommes se firent face, l’épée à la main.\nEntre eux, il ne restait que le sable.',
        'Soudain, ils entendirent une femme chanter. Elle prit\nun rameau de figuier, le courba, et tendit un fil entre ses bouts.',
        'Ainsi naquit l’imzad.\nLes cœurs s’apaisèrent, les épées tombèrent dans le sable.',
        'Les guerriers s’assirent autour de la femme,\net se mirent à chanter, eux aussi.',
        'C’est une légende, mais l’imzad est bien réel : une demi-calebasse,\nune corde, un archet. Les femmes jouent, les hommes chantent.',
        'Depuis 2013, il est inscrit au patrimoine de l’UNESCO.\nÀ Tamanrasset, une école a été fondée pour l’enseigner.'],
      end: 'Parfois, une seule mélodie suffit.', note: 'Légende touarègue ; dessins imaginés',
    },
    en: {
      title: 'The imzad', sub: 'The melody that stopped a war',
      c: ['They say that in the heart of the Sahara,\ntwo tribes once set out for a deadly battle.',
        'The men stood face to face, swords in hand.\nOnly the sand was left between them.',
        'Suddenly, they heard a woman singing.\nShe took a fig branch, bent it, and tied its ends with a thread.',
        'And so the imzad was born.\nHearts softened, and the swords fell on the sand.',
        'The warriors sat down around the woman,\nand began to sing as well.',
        'That is a legend, but the imzad is real: half a gourd,\none string, one bow. Women play it, men sing.',
        'Since 2013, it has been on UNESCO’s heritage list.\nIn Tamanrasset, a school was founded to teach it.'],
      end: 'Sometimes, one melody is enough.', note: 'A Tuareg legend; imagined drawings',
    },
  },
  len: [7, 9, 9, 11, 9, 9, 12, 10, 8], quiet: [3, 4, 5, 6, 8], bowed: [[0, 1], [3, 5.5], [4, 0.4], [5, 0.4], [6, 0.4], [7, 0.4], [8, 0.3]],
  scenes: () => {
    const M = (i, side) => ({ robe: side ? ['#7E3A20', '#E8D3A6', '#5A2A2A'][i % 3] : [WHITE, '#2D3F63', '#CDB48A'][i % 3], veil: side ? DARK : i % 3 === 1 ? WHITE : BLUE });
    const notes = (x, y, t, n = 9) => { for (let i = 0; i < n; i++) { const u = (t * 0.2 + i / n) % 1; g.globalAlpha = sin(u * PI) * 0.8; g.strokeStyle = SAND; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 30 + u * 420, -PI * 0.92, -PI * 0.08); if (i % 3 === 0) g.stroke(); else dot(x + cos(i * 2.1) * u * 380, y - 20 - Math.abs(sin(i * 2.1)) * u * 260, 4, SAND); } g.globalAlpha = 1; };
    const sword = (x, y, a) => at(x, y, 1.5, () => { g.rotate(a); line([[-30, 0], [26, 0]], 4, SAND); line([[-18, -7], [-18, 7]], 3, DARK); });
    return [
      { bg: 'red', draw(t) { reveal(ease(t / 2.6), 60, 330, 1160, 240, () => { at(600, 558, 2.7, () => woman({ p: t * 2.6, imzad: true })); }); for (const [x, f] of [[180, false], [270, false], [1020, true], [1110, true]]) at(x, 558, 1.25, () => tuareg({ walk: false, ...M(x / 90 | 0, f), hold: 'staff' }), f); } },
      { bg: 'day', draw(t) { // two columns on their way
        sun(640, 150, 40, OCHRE, t); pillars(30, 500, 0.5, '#CB935F', 33, 12, 230); ground(GY, '#B9713F');
        for (let i = 0; i < 5; i++) { at(-40 + i * 88 + t * 20, 562, 1.45, () => tuareg({ p: t * 4.4 + i, ...M(i, 0), hold: 'sword', shield: true, arm: [28, -66] })); at(1320 - i * 88 - t * 20, 562, 1.45, () => tuareg({ p: t * 4.4 + i, ...M(i, 1), hold: 'sword', shield: true, arm: [28, -66] }), true); }
      } },
      { bg: 'red', draw(t) { // face to face
        ground(GY, '#9A4E2A', 4); const up = -66 - ease((t - 2) / 3) * 34;
        for (let i = 0; i < 5; i++) { const w = sin(t * 2 + i) * 2; at(60 + i * 98, 566, 1.85, () => tuareg({ walk: false, ...M(i, 0), hold: 'sword', shield: true, arm: [30, up + w] })); at(1220 - i * 98, 566, 1.85, () => tuareg({ walk: false, ...M(i, 1), hold: 'sword', shield: true, arm: [30, up - w] }), true); }
        for (let i = 0; i < 16; i++) { const u = (t * 0.35 + i / 16) % 1; g.globalAlpha = 0.4 * sin(u * PI); line([[420 + u * 440, 500 + (i % 5) * 14], [470 + u * 440, 498 + (i % 5) * 14]], 3, SAND); } g.globalAlpha = 1;
      } },
      { bg: 'night', draw(t) { // the woman, the branch, the thread
        ground(GY, '#8E5030', 4); dot(1080, 140, 42, SAND);
        at(300, 552, 1.9, () => palm(105, t, 2, '#46512E')); at(470, 556, 3.2, () => woman({}));
        const k = ease((t - 2.5) / 2.4), s = ease((t - 5.2) / 1.2), x = 760, L = 150, a = k * 1.15; // a straight branch bends into a bow
        const pts = []; for (let i = -8; i <= 8; i++) { const u = i / 8; pts.push(a < 0.02 ? [x + u * L, 400] : [x + sin(u * a) * L / a, 400 - (cos(u * a) - cos(a)) * L / a]); }
        line([[600, 430], [x + pts[0][0] - x - 6, pts[0][1] + 4]], 12, '#3A2340'); line(pts, 9, '#8A5A34');
        for (const i of [3, 6, 10, 13]) { const [px, py] = pts[i]; poly([[px, py], [px + 14, py - 26], [px + 28, py - 20], [px + 20, py - 6]], '#5E6B3A'); }
        if (s > 0) line([pts[0], [pts[0][0] + (pts[16][0] - pts[0][0]) * s, pts[0][1]]], 3, WHITE); if (t > 6.2) notes(x, 380, t, 9);
      } },
      { bg: 'red', draw(t) { // the swords fall
        ground(GY, '#9A4E2A', 4); at(600, 556, 2.2, () => woman({ p: t * 2.6, imzad: true })); notes(640, 440, t);
        for (let i = 0; i < 3; i++) { const d = clamp((t - 1.6 - i * 0.7) / 0.7), arm = [30, -88 + d * 38]; for (const f of [false, true]) { const x = f ? 1210 - i * 112 : 70 + i * 112; at(x, 566, 1.7, () => tuareg({ walk: false, ...M(i, f), arm, hold: d < 0.05 ? 'sword' : null }), f); if (d >= 0.05) sword(x + (f ? -62 : 62), 440 + d * d * 128, (f ? -1 : 1) * (0.9 - d * 0.85)); } }
      } },
      { bg: 'night', draw(t) { // they sit and sing around her
        const r = rng(9); for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * 330, z = 0.8 + r() * 1.8; g.globalAlpha = clamp(0.45 + 0.5 * sin(t * 1.4 + i)); dot(x, y, z, SAND); } g.globalAlpha = 1;
        ground(GY - 20, '#8E5030', 4); const q = 0.9 + sin(t * 7) * 0.1; g.globalAlpha = 0.16; dot(760, 520, 210 * q, '#E8863F'); g.globalAlpha = 1;
        at(600, 552, 2, () => woman({ p: t * 2.6, imzad: true })); poly([[738, 556], [748, 520 * q + 20], [760, 470 + 20 * q], [774, 512 + 14 * q], [786, 556]], '#E8863F'); poly([[748, 556], [760, 512 + 10 * q], [774, 556]], '#F4C265'); line([[728, 558], [794, 552]], 7, DARK); line([[730, 552], [792, 560]], 7, DARK);
        const sit = (x, f, i) => { const b = sin(t * 2.6 + i) * 2; at(x, 556 + b, 1.75, () => { const c = M(i, f); if (f) c.veil = i % 2 ? '#B9713F' : '#E8D3A6'; poly([[-26, 0], [-20, -14], [-10, -48], [10, -48], [20, -16], [36, -8], [38, 0]], c.robe); dot(1, -58, 9.5, c.veil); poly([[-9, -63], [-3, -72], [9, -71], [13, -63], [8, -59], [-8, -58]], c.veil); line([[4, -60], [10, -60]], 3, SAND); }, f); };
        [90, 210, 330, 450].forEach((x, i) => sit(x, false, i)); [900, 1010, 1120, 1220].forEach((x, i) => sit(x, true, i));
      } },
      { bg: 'pale', draw(t) { // the real instrument, close up
        const m = sin(t * 2.2) * 46; ground(GY + 16, '#C98B55', 3);
        reveal(ease(t / 2.4), 330, 60, 900, 500, () => {
          line([[470, 420], [1090, 214]], 17, '#8A5A34'); g.fillStyle = '#A8693A'; g.beginPath(); g.ellipse(560, 392, 150, 142, -0.32, 0, 7); g.fill(); g.fillStyle = '#F0DDB6'; g.beginPath(); g.ellipse(560, 384, 134, 124, -0.32, 0, 7); g.fill();
          for (const [cx, cy] of [[610, 440], [520, 330]]) for (let i = 0; i < 7; i++) dot(cx + (i && cos(i) * 15), cy + (i && sin(i) * 15), 3.6, DARK); // sound holes in a rosette
          line([[452, 414], [1076, 206]], 3, DARK); line([[590, 340], [604, 366], [630, 352]], 8, RED); for (let i = 0; i < 4; i++) line([[1010 + i * 12, 226 - i * 4], [1018 + i * 12, 250 - i * 4]], 5, RED);
        });
        if (t > 2.2) { g.globalAlpha = clamp(t - 2.2); g.strokeStyle = '#5C2F20'; g.lineWidth = 9; g.beginPath(); g.moveTo(590 + m * 0.35, 120 + m); g.quadraticCurveTo(750 + m * 0.35, 290 + m, 670 + m * 0.35, 510 + m); g.stroke(); line([[590 + m * 0.35, 120 + m], [670 + m * 0.35, 510 + m]], 3, DARK); g.globalAlpha = 1; }
        at(130, 562, 2.3, () => woman({ p: t * 2.2, imzad: true }));
      } },
      { bg: 'day', draw(t) { // a circle of girls learning
        sun(1090, 140, 36, OCHRE, t); house(230, 560, 400, 330, '#C98B55'); house(520, 556, 200, 190, '#D49C66'); ground(GY, '#B9713F', 4);
        at(250, 556, 2.2, () => woman({ p: t * 2.6, imzad: true, robe: '#5A2A2A' })); const c = ['#3A2340', '#2D3F63', '#7E3A20', '#5E6B3A']; for (let i = 0; i < 4; i++) { const k = ease((t - 1 - i * 0.7) / 0.8); if (k > 0) { g.globalAlpha = k; at(620 + i * 165, 562, 1.6, () => woman({ p: t * 2.6 + i * 0.25, imzad: true, robe: c[i] }), true); g.globalAlpha = 1; } }
      } },
      { bg: 'red', draw(t) { reveal(ease(t / 2), 60, 400, 1160, 190, () => { at(600, 572, 2.1, () => woman({ p: t * 2.6, imzad: true })); sword(330, 566, 0.05); sword(420, 560, -0.12); sword(860, 562, 0.1); sword(950, 567, -0.04); }); } },
    ];
  },
};
