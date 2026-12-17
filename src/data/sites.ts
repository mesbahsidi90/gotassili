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
};

const TODO: L = { ar: '[للإضافة]', fr: '[à compléter]' };
const PLATEAU: L = { ar: 'هضبة التاسيلي', fr: 'Plateau du Tassili' };
const NEAR_DJANET: L = { ar: 'قرب جانت', fr: 'Près de Djanet' };
const ROCK_ART: L = { ar: 'فن صخري', fr: 'Art rupestre' };

export const SITES: Site[] = [
  {
    id: 'sefar',
    name: { ar: 'سفار', fr: 'Sefar' },
    place: { ar: 'هضبة التاسيلي · قرب جانت', fr: 'Plateau du Tassili · près de Djanet' },
    tag: ROCK_ART,
    description: {
      ar: 'من أكبر تجمّعات الفن الصخري في التاسيلي: متاهة من الأعمدة والممرات الصخرية تشبه مدينة مهجورة، وعلى جدرانها رسومات من مراحل مختلفة، أشهرها رسومات «الرؤوس المستديرة».',
      fr: 'L’un des plus grands ensembles d’art rupestre du Tassili : un dédale de piliers et de couloirs de grès qui ressemble à une ville abandonnée, dont les parois portent des peintures de plusieurs époques, notamment celles des « Têtes rondes ».',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 60, y: 46 },
    pano: require('@/assets/panos/sefar.png'),
    hotspots: [
      {
        yaw: -60,
        pitch: -2,
        title: { ar: 'رسومات الرؤوس المستديرة', fr: 'Les Têtes rondes' },
        text: { ar: 'أشكال بشرية برؤوس مستديرة، من أقدم مراحل الرسم في التاسيلي.', fr: 'Des figures humaines à tête ronde, parmi les plus anciennes phases picturales du Tassili.' },
      },
      {
        yaw: 20,
        pitch: -4,
        title: { ar: 'ممرات المدينة الصخرية', fr: 'Les rues de la ville de pierre' },
        text: { ar: 'شوارع طبيعية بين أعمدة الحجر الرملي، يسهل أن يتوه فيها الزائر دون مرشد.', fr: 'Des ruelles naturelles entre les piliers de grès, où l’on se perd facilement sans guide.' },
      },
      {
        yaw: 110,
        pitch: -3,
        title: { ar: 'ملجأ صخري', fr: 'Abri sous roche' },
        text: { ar: 'تجاويف احتمى بها الإنسان قديمًا، وعلى سقوفها رسومات.', fr: 'Des cavités où l’homme s’abritait autrefois, aux plafonds ornés de peintures.' },
      },
    ],
  },
  {
    id: 'jabbaren',
    name: { ar: 'جبارين', fr: 'Jabbaren' },
    place: PLATEAU,
    tag: ROCK_ART,
    description: {
      ar: 'يعني اسمه بالتماهق «العمالقة»، نسبةً إلى رسوماته البشرية الضخمة. يُصعد إليه مشيًا على الأقدام عبر ممر صخري إلى أعلى الهضبة برفقة مرشد.',
      fr: 'Son nom signifie « les géants » en tamahaq, en référence à ses immenses figures humaines. On y monte à pied par un sentier rocheux jusqu’au sommet du plateau, accompagné d’un guide.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 44, y: 32 },
    pano: require('@/assets/panos/jabbaren.png'),
    hotspots: [
      {
        yaw: -30,
        pitch: -2,
        title: { ar: 'العمالقة', fr: 'Les géants' },
        text: { ar: 'رسومات بشرية بأحجام كبيرة أعطت الموقع اسمه.', fr: 'De grandes figures humaines qui ont donné son nom au site.' },
      },
      {
        yaw: 75,
        pitch: -6,
        title: { ar: 'الطريق إلى الهضبة', fr: 'La montée vers le plateau' },
        text: { ar: 'يُصعد إليه مشيًا عبر ممر صخري برفقة مرشد.', fr: 'On y accède à pied par un sentier rocheux, avec un guide.' },
      },
    ],
  },
  {
    id: 'tin',
    name: { ar: 'تين تازاريفت', fr: 'Tin Tazarift' },
    place: PLATEAU,
    tag: { ar: 'تكوينات صخرية', fr: 'Formations rocheuses' },
    description: {
      ar: 'غابة من الأعمدة الصخرية نحتتها الرياح عبر آلاف السنين، تحتضن ملاجئ صخرية مزيّنة برسومات لحيوانات عاشت هنا حين كانت الأرض أكثر خضرة.',
      fr: 'Une forêt de piliers sculptés par le vent au fil des millénaires, qui abrite des abris sous roche ornés d’animaux ayant vécu ici quand la région était plus verte.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 70, y: 38 },
    pano: require('@/assets/panos/tin.png'),
    hotspots: [
      {
        yaw: -45,
        pitch: -1,
        title: { ar: 'غابة الحجر', fr: 'La forêt de pierre' },
        text: { ar: 'أعمدة نحتتها الرياح والمياه عبر آلاف السنين.', fr: 'Des piliers façonnés par le vent et l’eau pendant des milliers d’années.' },
      },
      {
        yaw: 90,
        pitch: -3,
        title: { ar: 'رسومات الحيوانات', fr: 'Les animaux peints' },
        text: { ar: 'مشاهد لحيوانات عاشت في التاسيلي حين كان مناخه أرطب.', fr: 'Des scènes d’animaux qui vivaient au Tassili quand son climat était plus humide.' },
      },
    ],
  },
  {
    id: 'vache',
    name: { ar: 'البقرة الباكية', fr: 'La Vache qui pleure' },
    place: NEAR_DJANET,
    tag: { ar: 'نقوش صخرية', fr: 'Gravures rupestres' },
    description: {
      ar: 'نقوش لأبقار محفورة في الصخر تبدو في أعينها دموع، من مرحلة الرعي في العصر الحجري الحديث. من أشهر رموز التاسيلي وأقربها إلى جانت.',
      fr: 'Des vaches gravées dans la roche, dont les yeux semblent verser des larmes, datant de la période pastorale du Néolithique. L’un des symboles les plus célèbres du Tassili, et le plus proche de Djanet.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 54, y: 82 },
    pano: require('@/assets/panos/vache.png'),
    hotspots: [
      {
        yaw: -15,
        pitch: -5,
        title: { ar: 'البقرة الباكية', fr: 'La Vache qui pleure' },
        text: { ar: 'نقش لأبقار تبدو في أعينها دموع، ويُقال إنها تبكي جفاف الأرض.', fr: 'Des vaches gravées qui semblent pleurer ; on dit qu’elles pleurent l’assèchement de la terre.' },
      },
      {
        yaw: 60,
        pitch: -4,
        title: { ar: 'تقنية النقش', fr: 'La technique de gravure' },
        text: { ar: 'خطوط محفورة بعمق في الصخر، تختلف عن الرسوم الملوّنة.', fr: 'Des traits profondément gravés dans la roche, différents des peintures colorées.' },
      },
    ],
  },
  {
    id: 'iherir',
    name: { ar: 'قلتة إهرير', fr: 'Guelta d’Iherir' },
    place: { ar: 'شمال الهضبة', fr: 'Nord du plateau' },
    tag: { ar: 'واحات ومياه', fr: 'Oasis et eau' },
    description: {
      ar: 'واحة في عمق وادٍ ضيّق، فيها مياه دائمة نادرة في قلب الصحراء، تحيط بها أشجار النخيل وقرية صغيرة.',
      fr: 'Une oasis au fond d’un étroit canyon, avec une eau permanente rare au cœur du désert, entourée de palmiers et d’un petit village.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 22, y: 18 },
    pano: require('@/assets/panos/iherir.png'),
    hotspots: [
      {
        yaw: -20,
        pitch: -12,
        title: { ar: 'القلتة', fr: 'La guelta' },
        text: { ar: 'بركة مياه دائمة نادرة وسط الصحراء.', fr: 'Un bassin d’eau permanente, rare au milieu du désert.' },
      },
      {
        yaw: 70,
        pitch: -3,
        title: { ar: 'النخيل والبساتين', fr: 'Palmiers et jardins' },
        text: { ar: 'زراعة تقليدية يعتني بها سكان القرية.', fr: 'Une agriculture traditionnelle entretenue par les habitants du village.' },
      },
    ],
  },
  {
    id: 'admer',
    name: { ar: 'عرق أدمر', fr: 'Erg Admer' },
    place: NEAR_DJANET,
    tag: { ar: 'كثبان ونجوم', fr: 'Dunes et étoiles' },
    description: {
      ar: 'بحر من الكثبان الذهبية قرب جانت، مكان مثالي لمشاهدة الغروب وليالي النجوم في واحدة من أصفى سماوات العالم.',
      fr: 'Une mer de dunes dorées près de Djanet, idéale pour admirer le coucher du soleil et les nuits étoilées sous l’un des ciels les plus purs du monde.',
    },
    durationFromDjanet: TODO,
    difficulty: TODO,
    map: { x: 30, y: 86 },
    pano: require('@/assets/panos/admer.png'),
    hotspots: [
      {
        yaw: 0,
        pitch: -8,
        title: { ar: 'الكثبان', fr: 'Les dunes' },
        text: { ar: 'رمال ذهبية تتغير ألوانها مع حركة الشمس.', fr: 'Des sables dorés qui changent de couleur avec la course du soleil.' },
      },
      {
        yaw: 120,
        pitch: 25,
        title: { ar: 'سماء الليل', fr: 'Le ciel nocturne' },
        text: { ar: 'سماء صافية مثالية لرصد النجوم.', fr: 'Un ciel limpide, idéal pour observer les étoiles.' },
      },
    ],
  },
];

export const getSite = (id: string | undefined) => SITES.find((s) => s.id === id);

/** Opening text of the Experiences tab. */
export const INTRO = {
  eyebrow: { ar: 'روح التاسيلي', fr: 'Rouh Tassili' },
  title: { ar: 'رحلة عبر الزمن', fr: 'Voyage à travers le temps' },
  paragraphs: [
    {
      ar: 'تاسيلي ناجر، «هضبة الأنهار» بلغة الطوارق، متحف مفتوح في قلب الصحراء الجزائرية.',
      fr: 'Le Tassili n’Ajjer, le « plateau des rivières » en langue touarègue, est un musée à ciel ouvert au cœur du Sahara algérien.',
    },
    {
      ar: 'على صخوره أكثر من خمسة عشر ألف رسم ونقش، تحكي كيف عاش الإنسان هنا حين كانت الصحراء خضراء، بين الأنهار والزرافات وقطعان الأبقار.',
      fr: 'Ses roches portent plus de quinze mille peintures et gravures qui racontent la vie des hommes à l’époque où le désert était vert, peuplé de rivières, de girafes et de troupeaux.',
    },
    {
      ar: 'سُجّل في قائمة التراث العالمي لليونسكو عام 1982. ندعوك إلى اكتشافه بعين المحبّ، وإلى حمايته لمن يأتي بعدك.',
      fr: 'Inscrit au patrimoine mondial de l’UNESCO en 1982, il vous invite à le découvrir avec respect, et à le protéger pour ceux qui viendront après vous.',
    },
  ] as L[],
};

export const CULTURE: { title: L; unesco: boolean; text: L; photo: PhotoKey }[] = [
  {
    title: { ar: 'السبيبة', fr: 'La Sebeïba' },
    photo: 'sebiba',
    unesco: true,
    text: {
      ar: 'احتفال سنوي في جانت بالرقص والطبول والأزياء التقليدية، تتنافس فيه أحياء الواحة ويُحيي ذاكرة قديمة.',
      fr: 'Fête annuelle à Djanet, avec danses, tambours et costumes traditionnels, où les quartiers de l’oasis rivalisent en ravivant une mémoire ancienne.',
    },
  },
  {
    title: { ar: 'الإمزاد', fr: 'L’imzad' },
    photo: 'imzad',
    unesco: true,
    text: {
      ar: 'آلة وترية واحدة تعزف عليها نساء الطوارق، ترافق الشعر والحكايات في المجالس.',
      fr: 'Instrument à une seule corde joué par les femmes touarègues, qui accompagne la poésie et les récits lors des veillées.',
    },
  },
  {
    title: { ar: 'الشاي في الصحراء', fr: 'Le thé du désert' },
    photo: 'tea',
    unesco: false,
    text: {
      ar: 'طقس الضيافة: ثلاث كؤوس تُقدَّم ببطء حول النار، وهو جزء من كل رحلة.',
      fr: 'Rituel d’hospitalité : trois verres servis lentement autour du feu, un moment de chaque voyage.',
    },
  },
];

/** Visit tab: practical information. */
export const VISIT = {
  eyebrow: { ar: 'زيارة التاسيلي', fr: 'Visiter le Tassili' },
  title: { ar: 'خطّط لرحلتك', fr: 'Préparez votre voyage' },
  intro: {
    ar: 'جانت هي بوابة التاسيلي. من هناك تنطلق الرحلات برفقة وكالة سياحية ومرشد معتمدين.',
    fr: 'Djanet est la porte du Tassili. C’est de là que partent les excursions, avec une agence et un guide agréés.',
  },
  items: [
    { icon: 'plane', title: { ar: 'الوصول', fr: 'Arriver' }, text: { ar: 'رحلات جوية إلى مطار جانت، أغلبها عبر الجزائر العاصمة.', fr: 'Vols vers l’aéroport de Djanet, le plus souvent via Alger.' } },
    { icon: 'sun', title: { ar: 'أفضل موسم', fr: 'Meilleure saison' }, text: { ar: 'من أكتوبر إلى أبريل، حين يعتدل الحر. ليالي الشتاء باردة.', fr: 'D’octobre à avril, quand la chaleur s’adoucit. Les nuits d’hiver sont froides.' } },
    { icon: 'guide', title: { ar: 'مرشد معتمد', fr: 'Guide agréé' }, text: { ar: 'دخول الحظيرة الوطنية يكون برفقة مرشد عبر وكالة سياحية معتمدة.', fr: 'L’accès au parc national se fait avec un guide, via une agence agréée.' } },
    { icon: 'bag', title: { ar: 'ماذا تحمل', fr: 'Que prendre' }, text: { ar: 'ماء كافٍ، غطاء للرأس، حذاء للمشي، ولباس دافئ للّيل.', fr: 'De l’eau en quantité, un chèche, de bonnes chaussures de marche et des vêtements chauds pour la nuit.' } },
    { icon: 'offline', title: { ar: 'قبل الانطلاق', fr: 'Avant de partir' }, text: { ar: 'الشبكة شبه منعدمة في الهضبة، والتطبيق وجولاته تعمل دون إنترنت.', fr: 'Le réseau est quasi absent sur le plateau ; l’application et ses visites fonctionnent hors ligne.' } },
  ] as const,
  rules: [
    { ar: 'لا تلمس الرسوم ولا ترشّ عليها الماء.', fr: 'Ne touchez pas les peintures et n’y versez pas d’eau.' },
    { ar: 'لا تأخذ الحجارة ولا الأدوات القديمة.', fr: 'Ne prenez ni pierres ni objets anciens.' },
    { ar: 'ابقَ على المسارات مع مرشدك.', fr: 'Restez sur les sentiers avec votre guide.' },
    { ar: 'لا تترك أثرًا: أعد نفاياتك معك.', fr: 'Ne laissez aucune trace : remportez vos déchets.' },
  ] as L[],
};
