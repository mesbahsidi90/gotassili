/**
 * Site content for version 1. Edit the text here; replace the images in assets/panos/
 * with real 360° photos (equirectangular, width = 2 × height) using the same file names.
 *
 * Hotspot position in the 360 view: yaw = degrees left/right from the image centre
 * (-180…180), pitch = degrees up/down (-90…90).
 * Fields marked [للإضافة] still need verified information.
 */
export type Hotspot = { yaw: number; pitch: number; title: string; text: string };

export type Site = {
  id: string;
  name: string;
  stamp: string;
  place: string;
  tag: string;
  category: 'art' | 'nature';
  description: string;
  durationFromDjanet: string;
  difficulty: string;
  /** position on the illustrative map, in % of its width/height */
  map: { x: number; y: number };
  pano: number;
  hotspots: Hotspot[];
};

export const SITES: Site[] = [
  {
    id: 'sefar',
    name: 'سفار',
    stamp: 'سفار',
    place: 'هضبة التاسيلي · قرب جانت',
    tag: 'فن صخري',
    category: 'art',
    description:
      'من أكبر تجمّعات الفن الصخري في التاسيلي: متاهة من الأعمدة والممرات الصخرية تشبه مدينة مهجورة، وعلى جدرانها رسومات من مراحل مختلفة، أشهرها رسومات «الرؤوس المستديرة».',
    durationFromDjanet: '[للإضافة]',
    difficulty: '[للإضافة]',
    map: { x: 60, y: 46 },
    pano: require('@/assets/panos/sefar.png'),
    hotspots: [
      { yaw: -60, pitch: -2, title: 'رسومات الرؤوس المستديرة', text: 'أشكال بشرية برؤوس مستديرة، من أقدم مراحل الرسم في التاسيلي.' },
      { yaw: 20, pitch: -4, title: 'ممرات المدينة الصخرية', text: 'شوارع طبيعية بين أعمدة الحجر الرملي، يسهل أن يتوه فيها الزائر دون مرشد.' },
      { yaw: 110, pitch: -3, title: 'ملجأ صخري', text: 'تجاويف احتمى بها الإنسان قديمًا، وعلى سقوفها رسومات.' },
    ],
  },
  {
    id: 'jabbaren',
    name: 'جبارين',
    stamp: 'جبارين',
    place: 'هضبة التاسيلي',
    tag: 'فن صخري',
    category: 'art',
    description:
      'يعني اسمه بالتماهق «العمالقة»، نسبةً إلى رسوماته البشرية الضخمة. يُصعد إليه مشيًا على الأقدام عبر ممر صخري إلى أعلى الهضبة برفقة مرشد.',
    durationFromDjanet: '[للإضافة]',
    difficulty: '[للإضافة]',
    map: { x: 44, y: 32 },
    pano: require('@/assets/panos/jabbaren.png'),
    hotspots: [
      { yaw: -30, pitch: -2, title: 'العمالقة', text: 'رسومات بشرية بأحجام كبيرة أعطت الموقع اسمه.' },
      { yaw: 75, pitch: -6, title: 'الطريق إلى الهضبة', text: 'يُصعد إليه مشيًا عبر ممر صخري برفقة مرشد.' },
    ],
  },
  {
    id: 'tin',
    name: 'تين تازاريفت',
    stamp: 'تين تازاريفت',
    place: 'هضبة التاسيلي',
    tag: 'تكوينات صخرية',
    category: 'nature',
    description:
      'غابة من الأعمدة الصخرية نحتتها الرياح عبر آلاف السنين، تحتضن ملاجئ صخرية مزيّنة برسومات لحيوانات عاشت هنا حين كانت الأرض أكثر خضرة.',
    durationFromDjanet: '[للإضافة]',
    difficulty: '[للإضافة]',
    map: { x: 70, y: 38 },
    pano: require('@/assets/panos/tin.png'),
    hotspots: [
      { yaw: -45, pitch: -1, title: 'غابة الحجر', text: 'أعمدة نحتتها الرياح والمياه عبر آلاف السنين.' },
      { yaw: 90, pitch: -3, title: 'رسومات الحيوانات', text: 'مشاهد لحيوانات عاشت في التاسيلي حين كان مناخه أرطب.' },
    ],
  },
  {
    id: 'vache',
    name: 'البقرة الباكية',
    stamp: 'البقرة الباكية',
    place: 'قرب جانت',
    tag: 'نقوش صخرية',
    category: 'art',
    description:
      'نقوش لأبقار محفورة في الصخر تبدو في أعينها دموع، من مرحلة الرعي في العصر الحجري الحديث. من أشهر رموز التاسيلي وأقربها إلى جانت.',
    durationFromDjanet: '[للإضافة]',
    difficulty: '[للإضافة]',
    map: { x: 54, y: 82 },
    pano: require('@/assets/panos/vache.png'),
    hotspots: [
      { yaw: -15, pitch: -5, title: 'البقرة الباكية', text: 'نقش لأبقار تبدو في أعينها دموع، ويُقال إنها تبكي جفاف الأرض.' },
      { yaw: 60, pitch: -4, title: 'تقنية النقش', text: 'خطوط محفورة بعمق في الصخر، تختلف عن الرسوم الملوّنة.' },
    ],
  },
  {
    id: 'iherir',
    name: 'قلتة إهرير',
    stamp: 'إهرير',
    place: 'شمال الهضبة',
    tag: 'واحات ومياه',
    category: 'nature',
    description:
      'واحة في عمق وادٍ ضيّق، فيها مياه دائمة نادرة في قلب الصحراء، تحيط بها أشجار النخيل وقرية صغيرة.',
    durationFromDjanet: '[للإضافة]',
    difficulty: '[للإضافة]',
    map: { x: 22, y: 18 },
    pano: require('@/assets/panos/iherir.png'),
    hotspots: [
      { yaw: -20, pitch: -12, title: 'القلتة', text: 'بركة مياه دائمة نادرة وسط الصحراء.' },
      { yaw: 70, pitch: -3, title: 'النخيل والبساتين', text: 'زراعة تقليدية يعتني بها سكان القرية.' },
    ],
  },
  {
    id: 'admer',
    name: 'عرق أدمر',
    stamp: 'أدمر',
    place: 'قرب جانت',
    tag: 'كثبان ونجوم',
    category: 'nature',
    description:
      'بحر من الكثبان الذهبية قرب جانت، مكان مثالي لمشاهدة الغروب وليالي النجوم في واحدة من أصفى سماوات العالم.',
    durationFromDjanet: '[للإضافة]',
    difficulty: '[للإضافة]',
    map: { x: 30, y: 86 },
    pano: require('@/assets/panos/admer.png'),
    hotspots: [
      { yaw: 0, pitch: -8, title: 'الكثبان', text: 'رمال ذهبية تتغير ألوانها مع حركة الشمس.' },
      { yaw: 120, pitch: 25, title: 'سماء الليل', text: 'سماء صافية مثالية لرصد النجوم.' },
    ],
  },
];

export const getSite = (id: string | undefined) => SITES.find((s) => s.id === id);

export const CATEGORIES = [
  { id: 'all', label: 'الكل' },
  { id: 'art', label: 'فن صخري ونقوش' },
  { id: 'nature', label: 'طبيعة' },
] as const;

export const TIPS = [
  { title: 'مرشد معتمد:', text: 'دخول الحظيرة الوطنية يكون برفقة مرشد عبر وكالة معتمدة.' },
  { title: 'الموسم:', text: 'من أكتوبر إلى أبريل، حين يعتدل الحر.' },
  { title: 'حمّل قبل السفر:', text: 'الشبكة شبه منعدمة في الهضبة، فافتح التطبيق وجولاته قبل الانطلاق.' },
  { title: 'احمِ الرسوم:', text: 'لا لمس ولا ماء على الصخور المرسومة، ولا تأخذ الحجارة.' },
];

export const CULTURE = [
  {
    title: 'السبيبة',
    unesco: true,
    text: 'احتفال سنوي في جانت بالرقص والطبول والأزياء التقليدية، تتنافس فيه أحياء الواحة ويُحيي ذاكرة قديمة.',
  },
  {
    title: 'الإمزاد',
    unesco: true,
    text: 'آلة وترية واحدة تعزف عليها نساء الطوارق، ترافق الشعر والحكايات في المجالس.',
  },
  {
    title: 'الشاي في الصحراء',
    unesco: false,
    text: 'طقس الضيافة: ثلاث كؤوس تُقدَّم ببطء حول النار، وهو جزء من كل رحلة.',
  },
];
