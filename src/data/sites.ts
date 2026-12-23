import type { L } from '@/i18n';
import type { PhotoKey } from '@/data/photos';

/**
 * Content for version 1, in Arabic and French. Edit the text here; replace the images in
 * assets/panos/ with real 360° photos (equirectangular, width = 2 × height) using the
 * same file names.
 *
 * Hotspot position in the 360 view: yaw = degrees left/right from the image centre
 * (-180…180), pitch = degrees up/down (-90…90).
 * Fields marked [للإضافة] / [à compléter] still need verified information.
 */
export type Hotspot = { yaw: number; pitch: number; title: L; text: L };
/** An arrow drawn in a 360 photo; tapping it moves to another scene of the same site. */
export type SceneLink = { yaw: number; pitch: number; to: string };

export type Site = {
  id: string;
  name: L;
  place: L;
  tag: L;
  description: L;
  durationFromDjanet: L;
  difficulty: L;
  /** position on the illustrative map, in % of its width/height */
  map: { x: number; y: number };
  pano: number;
  hotspots: Hotspot[];
  /** name of the first scene in the tour's strip (the photo above); "Entrance" when not set */
  sceneName?: L;
  /** the tour's other 360 photos, in order; each is published as panos/<id>.jpg (see scripts/publish-panos.mjs) */
  scenes?: Scene[];
  /** the rock-art period(s) seen at the site, shown on its page */
  era?: L;
  /** arrows in the first scene; when not set, one arrow leads on to the next scene */
  links?: SceneLink[];
  /** text read aloud in the first scene; the site's description when not set */
  narration?: L;
};

/** One more 360 photo of a site. Its id is the site id with a number: sefar-2, sefar-3… */
export type Scene = { id: string; name: L; hotspots: Hotspot[]; links?: SceneLink[]; narration?: L };

const TODO: L = { ar: '[للإضافة]', fr: '[à compléter]', en: '[to be completed]' };
/** Whether a fact is known: neither empty nor still marked [للإضافة], here or in the dashboard. */
export const isKnown = (l: L | undefined): l is L => !!l?.ar && !l.ar.startsWith('[');
const PLATEAU: L = { ar: 'هضبة التاسيلي', fr: 'Plateau du Tassili', en: 'Tassili plateau' };
const NEAR_DJANET: L = { ar: 'قرب جانت', fr: 'Près de Djanet', en: 'Near Djanet' };
const ROCK_ART: L = { ar: 'فن صخري', fr: 'Art rupestre', en: 'Rock art' };

export const SITES: Site[] = [
  {
    id: 'sefar',
    name: { ar: 'سفار', fr: 'Sefar', en: 'Sefar' },
    place: { ar: 'هضبة التاسيلي · قرب جانت', fr: 'Plateau du Tassili · près de Djanet', en: 'Tassili plateau · near Djanet' },
    tag: ROCK_ART,
    description: {
      ar: 'من أكبر تجمّعات الفن الصخري في التاسيلي: متاهة من الأعمدة والممرات الصخرية تشبه مدينة مهجورة، وعلى جدرانها رسومات من مراحل مختلفة، أشهرها رسومات «الرؤوس المستديرة».',
      fr: 'L’un des plus grands ensembles d’art rupestre du Tassili : un dédale de piliers et de couloirs de grès qui ressemble à une ville abandonnée, dont les parois portent des peintures de plusieurs époques, notamment celles des « Têtes rondes ».',
      en: 'One of the largest groups of rock art in the Tassili: a maze of sandstone pillars and corridors that looks like an abandoned city, its walls covered with paintings from several periods, notably the “Round Heads”.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 60, y: 46 },
    scenes: [
      { id: 'sefar-2', name: { ar: 'الصخور عند الفجر', fr: 'Les rochers à l’aube', en: 'The rocks at dawn' }, hotspots: [] },
      { id: 'sefar-3', name: { ar: 'حافة الهضبة', fr: 'Le bord du plateau', en: 'The edge of the plateau' }, hotspots: [] },
    ],
    era: { ar: 'الرؤوس المستديرة، ثم الرعاة', fr: 'Têtes rondes, puis pasteurs', en: 'Round Heads, then herders' },
    pano: require('@/assets/panos/sefar.png'),
    hotspots: [
      {
        yaw: -60,
        pitch: -2,
        title: { ar: 'رسومات الرؤوس المستديرة', fr: 'Les Têtes rondes', en: 'The Round Heads' },
        text: { ar: 'أشكال بشرية برؤوس مستديرة، من أقدم مراحل الرسم في التاسيلي.', fr: 'Des figures humaines à tête ronde, parmi les plus anciennes phases picturales du Tassili.', en: 'Human figures with round heads, among the oldest painting phases of the Tassili.' },
      },
      {
        yaw: 20,
        pitch: -4,
        title: { ar: 'ممرات المدينة الصخرية', fr: 'Les rues de la ville de pierre', en: 'The streets of the stone city' },
        text: { ar: 'شوارع طبيعية بين أعمدة الحجر الرملي، يسهل أن يتوه فيها الزائر دون مرشد.', fr: 'Des ruelles naturelles entre les piliers de grès, où l’on se perd facilement sans guide.', en: 'Natural alleys between the sandstone pillars, where it is easy to get lost without a guide.' },
      },
      {
        yaw: 110,
        pitch: -3,
        title: { ar: 'ملجأ صخري', fr: 'Abri sous roche', en: 'Rock shelter' },
        text: { ar: 'تجاويف احتمى بها الإنسان قديمًا، وعلى سقوفها رسومات.', fr: 'Des cavités où l’homme s’abritait autrefois, aux plafonds ornés de peintures.', en: 'Hollows where people once took shelter, with painted ceilings.' },
      },
    ],
  },
  {
    id: 'jabbaren',
    name: { ar: 'جبارين', fr: 'Jabbaren', en: 'Jabbaren' },
    place: PLATEAU,
    tag: ROCK_ART,
    description: {
      ar: 'يعني اسمه بالتماهق «العمالقة»، نسبةً إلى رسوماته البشرية الضخمة. يُصعد إليه مشيًا على الأقدام عبر ممر صخري إلى أعلى الهضبة برفقة مرشد.',
      fr: 'Son nom signifie « les géants » en tamahaq, en référence à ses immenses figures humaines. On y monte à pied par un sentier rocheux jusqu’au sommet du plateau, accompagné d’un guide.',
      en: 'Its name means “the giants” in Tamahaq, after its huge human figures. You climb on foot along a rocky path to the top of the plateau, with a guide.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 44, y: 32 },
    scenes: [{ id: 'jabbaren-2', name: { ar: 'شروق الشمس', fr: 'Lever du soleil', en: 'Sunrise' }, hotspots: [] }],
    era: { ar: 'الرؤوس المستديرة', fr: 'Têtes rondes', en: 'Round Heads' },
    pano: require('@/assets/panos/jabbaren.png'),
    hotspots: [
      {
        yaw: -30,
        pitch: -2,
        title: { ar: 'العمالقة', fr: 'Les géants', en: 'The giants' },
        text: { ar: 'رسومات بشرية بأحجام كبيرة أعطت الموقع اسمه.', fr: 'De grandes figures humaines qui ont donné son nom au site.', en: 'Large human figures that gave the site its name.' },
      },
      {
        yaw: 75,
        pitch: -6,
        title: { ar: 'الطريق إلى الهضبة', fr: 'La montée vers le plateau', en: 'The climb to the plateau' },
        text: { ar: 'يُصعد إليه مشيًا عبر ممر صخري برفقة مرشد.', fr: 'On y accède à pied par un sentier rocheux, avec un guide.', en: 'Reached on foot along a rocky path, with a guide.' },
      },
    ],
  },
  {
    id: 'tin',
    name: { ar: 'تين تازاريفت', fr: 'Tin Tazarift', en: 'Tin Tazarift' },
    place: PLATEAU,
    tag: { ar: 'تكوينات صخرية', fr: 'Formations rocheuses', en: 'Rock formations' },
    description: {
      ar: 'غابة من الأعمدة الصخرية نحتتها الرياح عبر آلاف السنين، تحتضن ملاجئ صخرية مزيّنة برسومات لحيوانات عاشت هنا حين كانت الأرض أكثر خضرة.',
      fr: 'Une forêt de piliers sculptés par le vent au fil des millénaires, qui abrite des abris sous roche ornés d’animaux ayant vécu ici quand la région était plus verte.',
      en: 'A forest of pillars carved by the wind over thousands of years, sheltering rock overhangs decorated with animals that lived here when the region was greener.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 70, y: 38 },
    scenes: [{ id: 'tin-2', name: { ar: 'الغسق', fr: 'Le crépuscule', en: 'Dusk' }, hotspots: [] }],
    era: { ar: 'الرؤوس المستديرة', fr: 'Têtes rondes', en: 'Round Heads' },
    pano: require('@/assets/panos/tin.png'),
    hotspots: [
      {
        yaw: -45,
        pitch: -1,
        title: { ar: 'غابة الحجر', fr: 'La forêt de pierre', en: 'The stone forest' },
        text: { ar: 'أعمدة نحتتها الرياح والمياه عبر آلاف السنين.', fr: 'Des piliers façonnés par le vent et l’eau pendant des milliers d’années.', en: 'Pillars shaped by wind and water over thousands of years.' },
      },
      {
        yaw: 90,
        pitch: -3,
        title: { ar: 'رسومات الحيوانات', fr: 'Les animaux peints', en: 'The painted animals' },
        text: { ar: 'مشاهد لحيوانات عاشت في التاسيلي حين كان مناخه أرطب.', fr: 'Des scènes d’animaux qui vivaient au Tassili quand son climat était plus humide.', en: 'Scenes of animals that lived in the Tassili when its climate was wetter.' },
      },
    ],
  },
  {
    id: 'vache',
    name: { ar: 'البقرة الباكية', fr: 'La Vache qui pleure', en: 'The Weeping Cow' },
    place: NEAR_DJANET,
    tag: { ar: 'نقوش صخرية', fr: 'Gravures rupestres', en: 'Rock engravings' },
    description: {
      ar: 'نقوش لأبقار محفورة في الصخر تبدو في أعينها دموع، من مرحلة الرعي في العصر الحجري الحديث. من أشهر رموز التاسيلي وأقربها إلى جانت.',
      fr: 'Des vaches gravées dans la roche, dont les yeux semblent verser des larmes, datant de la période pastorale du Néolithique. L’un des symboles les plus célèbres du Tassili, et le plus proche de Djanet.',
      en: 'Cows engraved in the rock, whose eyes seem to shed tears, from the Neolithic pastoral period. One of the most famous symbols of the Tassili, and the closest to Djanet.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 54, y: 82 },
    scenes: [{ id: 'vache-2', name: { ar: 'الوادي', fr: 'La vallée', en: 'The valley' }, hotspots: [] }],
    era: { ar: 'الرعاة (نقش)', fr: 'Pasteurs (gravure)', en: 'Herders (engraving)' },
    pano: require('@/assets/panos/vache.png'),
    hotspots: [
      {
        yaw: -15,
        pitch: -5,
        title: { ar: 'البقرة الباكية', fr: 'La Vache qui pleure', en: 'The Weeping Cow' },
        text: { ar: 'نقش لأبقار تبدو في أعينها دموع، ويُقال إنها تبكي جفاف الأرض.', fr: 'Des vaches gravées qui semblent pleurer ; on dit qu’elles pleurent l’assèchement de la terre.', en: 'Engraved cows that seem to weep; it is said they mourn the drying of the land.' },
      },
      {
        yaw: 60,
        pitch: -4,
        title: { ar: 'تقنية النقش', fr: 'La technique de gravure', en: 'The engraving technique' },
        text: { ar: 'خطوط محفورة بعمق في الصخر، تختلف عن الرسوم الملوّنة.', fr: 'Des traits profondément gravés dans la roche, différents des peintures colorées.', en: 'Lines cut deep into the rock, unlike the coloured paintings.' },
      },
    ],
  },
  {
    id: 'iherir',
    name: { ar: 'قلتة إهرير', fr: 'Guelta d’Iherir', en: 'Guelta of Iherir' },
    place: { ar: 'شمال الهضبة', fr: 'Nord du plateau', en: 'North of the plateau' },
    tag: { ar: 'واحات ومياه', fr: 'Oasis et eau', en: 'Oasis and water' },
    description: {
      ar: 'واحة في عمق وادٍ ضيّق، فيها مياه دائمة نادرة في قلب الصحراء، تحيط بها أشجار النخيل وقرية صغيرة.',
      fr: 'Une oasis au fond d’un étroit canyon, avec une eau permanente rare au cœur du désert, entourée de palmiers et d’un petit village.',
      en: 'An oasis at the bottom of a narrow canyon, with permanent water, rare in the heart of the desert, surrounded by palm trees and a small village.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 22, y: 18 },
    scenes: [{ id: 'iherir-2', name: { ar: 'القاع الجاف', fr: 'Le lit asséché', en: 'The dry bed' }, hotspots: [] }],
    era: { ar: 'عصور متعددة', fr: 'Plusieurs périodes', en: 'Several periods' },
    pano: require('@/assets/panos/iherir.png'),
    hotspots: [
      {
        yaw: -20,
        pitch: -12,
        title: { ar: 'القلتة', fr: 'La guelta', en: 'The guelta' },
        text: { ar: 'بركة مياه دائمة نادرة وسط الصحراء.', fr: 'Un bassin d’eau permanente, rare au milieu du désert.', en: 'A pool of permanent water, rare in the middle of the desert.' },
      },
      {
        yaw: 70,
        pitch: -3,
        title: { ar: 'النخيل والبساتين', fr: 'Palmiers et jardins', en: 'Palms and gardens' },
        text: { ar: 'زراعة تقليدية يعتني بها سكان القرية.', fr: 'Une agriculture traditionnelle entretenue par les habitants du village.', en: 'Traditional farming kept up by the people of the village.' },
      },
    ],
  },
  {
    id: 'admer',
    name: { ar: 'عرق أدمر', fr: 'Erg Admer', en: 'Erg Admer' },
    place: NEAR_DJANET,
    tag: { ar: 'كثبان ونجوم', fr: 'Dunes et étoiles', en: 'Dunes and stars' },
    description: {
      ar: 'بحر من الكثبان الذهبية قرب جانت، مكان مثالي لمشاهدة الغروب وليالي النجوم في واحدة من أصفى سماوات العالم.',
      fr: 'Une mer de dunes dorées près de Djanet, idéale pour admirer le coucher du soleil et les nuits étoilées sous l’un des ciels les plus purs du monde.',
      en: 'A sea of golden dunes near Djanet, ideal for watching the sunset and starry nights under one of the clearest skies in the world.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 30, y: 86 },
    scenes: [{ id: 'admer-2', name: { ar: 'الطريق إلى العرق', fr: 'La route de l’erg', en: 'The road to the erg' }, hotspots: [] }],
    pano: require('@/assets/panos/admer.png'),
    hotspots: [
      {
        yaw: 0,
        pitch: -8,
        title: { ar: 'الكثبان', fr: 'Les dunes', en: 'The dunes' },
        text: { ar: 'رمال ذهبية تتغير ألوانها مع حركة الشمس.', fr: 'Des sables dorés qui changent de couleur avec la course du soleil.', en: 'Golden sands that change colour as the sun moves.' },
      },
      {
        yaw: 120,
        pitch: 25,
        title: { ar: 'سماء الليل', fr: 'Le ciel nocturne', en: 'The night sky' },
        text: { ar: 'سماء صافية مثالية لرصد النجوم.', fr: 'Un ciel limpide, idéal pour observer les étoiles.', en: 'A clear sky, ideal for stargazing.' },
      },
    ],
  },
];

export const getSite = (id: string | undefined) => SITES.find((s) => s.id === id);

/** Opening text of the Experiences tab. */
export const INTRO = {
  eyebrow: { ar: 'روح التاسيلي', fr: 'GoTassili', en: 'GoTassili' },
  title: { ar: 'رحلة عبر الزمن', fr: 'Voyage à travers le temps', en: 'A journey through time' },
  paragraphs: [
    {
      ar: 'تاسيلي ناجر، «هضبة الأنهار» بلغة الطوارق، متحف مفتوح في قلب الصحراء الجزائرية.',
      fr: 'Le Tassili n’Ajjer, le « plateau des rivières » en langue touarègue, est un musée à ciel ouvert au cœur du Sahara algérien.',
      en: 'The Tassili n’Ajjer, the “plateau of rivers” in the Tuareg language, is an open-air museum in the heart of the Algerian Sahara.',
    },
    {
      ar: 'على صخوره أكثر من خمسة عشر ألف رسم ونقش، تحكي كيف عاش الإنسان هنا حين كانت الصحراء خضراء، بين الأنهار والزرافات وقطعان الأبقار.',
      fr: 'Ses roches portent plus de quinze mille peintures et gravures qui racontent la vie des hommes à l’époque où le désert était vert, peuplé de rivières, de girafes et de troupeaux.',
      en: 'Its rocks carry more than fifteen thousand paintings and engravings that tell how people lived when the desert was green, full of rivers, giraffes and herds.',
    },
    {
      ar: 'سُجّل في قائمة التراث العالمي لليونسكو عام 1982. ندعوك إلى اكتشافه بعين المحبّ، وإلى حمايته لمن يأتي بعدك.',
      fr: 'Inscrit au patrimoine mondial de l’UNESCO en 1982, il vous invite à le découvrir avec respect, et à le protéger pour ceux qui viendront après vous.',
      en: 'Listed as a UNESCO World Heritage Site in 1982, it invites you to discover it with respect, and to protect it for those who come after you.',
    },
  ] as L[],
};

export const CULTURE: { title: L; unesco: boolean; text: L; photo: PhotoKey }[] = [
  {
    title: { ar: 'السبيبة', fr: 'La Sebeïba', en: 'The Sebiba' },
    photo: 'sebiba',
    unesco: true,
    text: {
      ar: 'احتفال سنوي في جانت بالرقص والطبول والأزياء التقليدية، تتنافس فيه أحياء الواحة ويُحيي ذاكرة قديمة.',
      fr: 'Fête annuelle à Djanet, avec danses, tambours et costumes traditionnels, où les quartiers de l’oasis rivalisent en ravivant une mémoire ancienne.',
      en: 'A yearly festival in Djanet, with dances, drums and traditional costumes, where the districts of the oasis compete and revive an ancient memory.',
    },
  },
  {
    title: { ar: 'الإمزاد', fr: 'L’imzad', en: 'The imzad' },
    photo: 'imzad',
    unesco: true,
    text: {
      ar: 'آلة وترية واحدة تعزف عليها نساء الطوارق، ترافق الشعر والحكايات في المجالس.',
      fr: 'Instrument à une seule corde joué par les femmes touarègues, qui accompagne la poésie et les récits lors des veillées.',
      en: 'A single-string instrument played by Tuareg women, accompanying poetry and stories at evening gatherings.',
    },
  },
  {
    title: { ar: 'الشاي في الصحراء', fr: 'Le thé du désert', en: 'Desert tea' },
    photo: 'tea',
    unesco: false,
    text: {
      ar: 'طقس الضيافة: ثلاث كؤوس تُقدَّم ببطء حول النار، وهو جزء من كل رحلة.',
      fr: 'Rituel d’hospitalité : trois verres servis lentement autour du feu, un moment de chaque voyage.',
      en: 'A ritual of hospitality: three glasses served slowly around the fire, a moment of every journey.',
    },
  },
];

/** Visit tab: practical information. */
export const VISIT = {
  eyebrow: { ar: 'زيارة التاسيلي', fr: 'Visiter le Tassili', en: 'Visit the Tassili' },
  title: { ar: 'خطّط لرحلتك', fr: 'Préparez votre voyage', en: 'Plan your trip' },
  intro: {
    ar: 'جانت هي بوابة التاسيلي. من هناك تنطلق الرحلات برفقة وكالة سياحية ومرشد معتمدين.',
    fr: 'Djanet est la porte du Tassili. C’est de là que partent les excursions, avec une agence et un guide agréés.',
    en: 'Djanet is the gateway to the Tassili. Trips leave from there, with a licensed agency and guide.',
  },
  items: [
    { icon: 'plane', title: { ar: 'الوصول', fr: 'Arriver', en: 'Getting there' }, text: { ar: 'رحلات جوية إلى مطار جانت، أغلبها عبر الجزائر العاصمة.', fr: 'Vols vers l’aéroport de Djanet, le plus souvent via Alger.', en: 'Flights to Djanet airport, usually via Algiers.' } },
    { icon: 'sun', title: { ar: 'أفضل موسم', fr: 'Meilleure saison', en: 'Best season' }, text: { ar: 'من أكتوبر إلى أبريل، حين يعتدل الحر. ليالي الشتاء باردة.', fr: 'D’octobre à avril, quand la chaleur s’adoucit. Les nuits d’hiver sont froides.', en: 'October to April, when the heat eases. Winter nights are cold.' } },
    { icon: 'guide', title: { ar: 'مرشد معتمد', fr: 'Guide agréé', en: 'Licensed guide' }, text: { ar: 'دخول الحظيرة الوطنية يكون برفقة مرشد عبر وكالة سياحية معتمدة.', fr: 'L’accès au parc national se fait avec un guide, via une agence agréée.', en: 'Entry to the national park is with a guide, through a licensed agency.' } },
    { icon: 'bag', title: { ar: 'ماذا تحمل', fr: 'Que prendre', en: 'What to bring' }, text: { ar: 'ماء كافٍ، غطاء للرأس، حذاء للمشي، ولباس دافئ للّيل.', fr: 'De l’eau en quantité, un chèche, de bonnes chaussures de marche et des vêtements chauds pour la nuit.', en: 'Plenty of water, a chèche, good walking shoes and warm clothes for the night.' } },
    { icon: 'offline', title: { ar: 'قبل الانطلاق', fr: 'Avant de partir', en: 'Before you go' }, text: { ar: 'الشبكة شبه منعدمة في الهضبة، والتطبيق وجولاته تعمل دون إنترنت.', fr: 'Le réseau est quasi absent sur le plateau ; l’application et ses visites fonctionnent hors ligne.', en: 'There is almost no network on the plateau; the app and its tours work offline.' } },
  ] as const,
  rules: [
    { ar: 'لا تلمس الرسوم ولا ترشّ عليها الماء.', fr: 'Ne touchez pas les peintures et n’y versez pas d’eau.', en: 'Do not touch the paintings or pour water on them.' },
    { ar: 'لا تأخذ الحجارة ولا الأدوات القديمة.', fr: 'Ne prenez ni pierres ni objets anciens.', en: 'Do not take stones or ancient objects.' },
    { ar: 'ابقَ على المسارات مع مرشدك.', fr: 'Restez sur les sentiers avec votre guide.', en: 'Stay on the paths with your guide.' },
    { ar: 'لا تترك أثرًا: أعد نفاياتك معك.', fr: 'Ne laissez aucune trace : remportez vos déchets.', en: 'Leave no trace: take your rubbish with you.' },
  ] as L[],
};
