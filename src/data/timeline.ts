import type { IconName } from '@/components/kit';
import type { L } from '@/i18n';

/**
 * The periods of Tassili rock art, oldest first. Dates are rounded and still debated by
 * researchers; review them with a specialist before a public release.
 */
export type Period = {
  id: string;
  icon: IconName;
  name: L;
  when: L;
  climate: L;
  text: L;
  /** sites of the app where this period can be seen */
  sites: string[];
};

export const TIMELINE: Period[] = [
  {
    id: 'bubaline',
    icon: 'buffalo',
    name: { ar: 'الجاموس العتيق', fr: 'Le Bubalin', en: 'The Bubaline' },
    when: { ar: 'منذ نحو 12 إلى 7 آلاف سنة', fr: 'Il y a environ 12 000 à 7 000 ans', en: 'About 12,000 to 7,000 years ago' },
    climate: { ar: 'سافانا خضراء', fr: 'Savane verdoyante', en: 'Green savannah' },
    text: {
      ar: 'نقوش كبيرة لحيوانات برية، بعضها انقرض، كالجاموس العتيق ذي القرون الضخمة، والفيل ووحيد القرن والزرافة. كان الإنسان يعيش على الصيد والقطف.',
      fr: 'De grandes gravures d’animaux sauvages, parfois disparus, comme le buffle antique aux cornes immenses, l’éléphant, le rhinocéros et la girafe. L’homme vivait de chasse et de cueillette.',
      en: 'Large engravings of wild animals, some now extinct, like the ancient buffalo with huge horns, the elephant, the rhinoceros and the giraffe. People lived by hunting and gathering.',
    },
    sites: [],
  },
  {
    id: 'roundheads',
    icon: 'roundhead',
    name: { ar: 'الرؤوس المستديرة', fr: 'Les Têtes rondes', en: 'The Round Heads' },
    when: { ar: 'منذ نحو 10 إلى 7 آلاف سنة', fr: 'Il y a environ 10 000 à 7 000 ans', en: 'About 10,000 to 7,000 years ago' },
    climate: { ar: 'أنهار وبحيرات', fr: 'Rivières et lacs', en: 'Rivers and lakes' },
    text: {
      ar: 'رسوم ملوّنة لأشكال بشرية برؤوس مستديرة بلا ملامح، بعضها بحجم هائل، في مشاهد يرى فيها الباحثون طقوسًا وحياة روحية لا نعرف عنها إلا القليل.',
      fr: 'Des peintures de silhouettes humaines à tête ronde et sans visage, parfois géantes, dans des scènes où les chercheurs voient des rites et une vie spirituelle encore mal connue.',
      en: 'Paintings of round-headed, faceless human figures, sometimes giant, in scenes where researchers see rituals and a spiritual life still little understood.',
    },
    sites: ['sefar', 'jabbaren'],
  },
  {
    id: 'pastoral',
    icon: 'cow',
    name: { ar: 'الرعاة والأبقار', fr: 'Les pasteurs et leurs bœufs', en: 'Herders and their cattle' },
    when: { ar: 'منذ نحو 7 إلى 4 آلاف سنة', fr: 'Il y a environ 7 000 à 4 000 ans', en: 'About 7,000 to 4,000 years ago' },
    climate: { ar: 'بداية الجفاف', fr: 'Début de l’assèchement', en: 'The drying begins' },
    text: {
      ar: 'قطعان الأبقار المرقّطة ومشاهد المخيمات بتفاصيل دقيقة: الرعي والحلب والنساء والأطفال. هي أكثر رسوم التاسيلي عددًا وشهرة.',
      fr: 'Des troupeaux de bœufs tachetés et des scènes de campement d’une grande finesse : la traite, la garde des troupeaux, les femmes et les enfants. C’est la période la plus représentée du Tassili.',
      en: 'Herds of spotted cattle and finely drawn camp scenes: milking, herding, women and children. It is the most represented period of the Tassili.',
    },
    sites: ['jabbaren', 'sefar', 'vache'],
  },
  {
    id: 'horse',
    icon: 'horse',
    name: { ar: 'الحصان والعربات', fr: 'Le cheval et les chars', en: 'The horse and the chariots' },
    when: { ar: 'منذ نحو 3 آلاف سنة', fr: 'Il y a environ 3 000 ans', en: 'About 3,000 years ago' },
    climate: { ar: 'صحراء تتّسع', fr: 'Le désert s’étend', en: 'The desert spreads' },
    text: {
      ar: 'عربات تجرّها خيول تبدو كأنها تطير، وأشكال بشرية بأجساد مثلثة. في هذه المرحلة ظهرت الكتابة الليبية القديمة.',
      fr: 'Des chars tirés par des chevaux au « galop volant » et des personnages au corps en double triangle. C’est l’époque où apparaît l’écriture libyque.',
      en: 'Chariots pulled by horses in a “flying gallop” and figures with double-triangle bodies. This is when the Libyco-Berber script appears.',
    },
    sites: [],
  },
  {
    id: 'camel',
    icon: 'camel',
    name: { ar: 'الجمل', fr: 'Le dromadaire', en: 'The camel' },
    when: { ar: 'منذ نحو ألفي سنة إلى اليوم', fr: 'Depuis environ 2 000 ans', en: 'For about 2,000 years' },
    climate: { ar: 'الصحراء كما نعرفها', fr: 'Le Sahara d’aujourd’hui', en: 'Today’s Sahara' },
    text: {
      ar: 'مع اشتداد الجفاف حلّ الجمل محلّ الحصان، ورافقت الرسومَ كتابةُ التيفيناغ التي لا يزال الطوارق يكتبون بها.',
      fr: 'Avec l’aridité, le dromadaire remplace le cheval, et les dessins s’accompagnent de tifinagh, l’écriture que les Touaregs utilisent encore.',
      en: 'As the land dried, the camel replaced the horse, and the drawings came with tifinagh, the script the Tuareg still use.',
    },
    sites: [],
  },
];
