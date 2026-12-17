import type { IconName } from '@/components/kit';
import type { PhotoKey } from '@/data/photos';
import type { L } from '@/i18n';

/**
 * Places worth a visit around Djanet besides the 360 tours (shown as slides on Experiences).
 * Facts checked against guidebooks and botanical sources; keep claims cautious.
 */
export type Place = { id: string; icon: IconName; name: L; where: L; text: L; photo?: PhotoKey };

export const PLACES: Place[] = [
  {
    id: 'ksour',
    photo: 'ksour',
    icon: 'ksar',
    name: { ar: 'القصور الثلاثة', fr: 'Les trois ksour' },
    where: { ar: 'في واحة جانت', fr: 'Dans l’oasis de Djanet' },
    text: {
      ar: 'أزلواز والميهان وأجاهيل: قرى جانت العتيقة بالطين والحجر على ضفاف الوادي. الميهان بينهما في المنتصف، ومن أعلاه تطل على الواحة كلها. هنا تقام احتفالات السبيبة.',
      fr: 'Azelouaz, El Mihan et Adjahil : les vieux villages de terre et de pierre de Djanet, au bord de l’oued. El Mihan, entre les deux autres, domine toute l’oasis. C’est ici qu’a lieu la Sebiba.',
    },
  },
  {
    id: 'museum',
    icon: 'museum',
    name: { ar: 'متحف التاسيلي', fr: 'Musée du Tassili' },
    where: { ar: 'وسط جانت', fr: 'Centre de Djanet' },
    text: {
      ar: 'بداية جيدة قبل الصعود إلى الهضبة: معروضات عن الفن الصخري والحياة في التاسيلي وأهله.',
      fr: 'Un bon début avant de monter sur le plateau : expositions sur l’art rupestre, la vie au Tassili et ses habitants.',
    },
  },
  {
    id: 'oasis',
    photo: 'oasis',
    icon: 'palm',
    name: { ar: 'واحة جانت', fr: 'La palmeraie de Djanet' },
    where: { ar: 'وادي إدجريو', fr: 'Oued Idjeriou' },
    text: {
      ar: 'نخيل وبساتين في وادٍ بين جبال التاسيلي ورمال عرق أدمر. نزهة هادئة عند الغروب، مع سوق جانت وحرفييها.',
      fr: 'Palmiers et jardins dans une vallée entre les falaises du Tassili et les dunes de l’erg Admer. Une balade paisible au coucher du soleil, avec le marché et ses artisans.',
    },
  },
  {
    id: 'essendilene',
    icon: 'water',
    name: { ar: 'قلتة إسنديلن', fr: 'Guelta d’Essendilène' },
    where: { ar: 'شمال جانت', fr: 'Au nord de Djanet' },
    text: {
      ar: 'من أشهر قلتات التاسيلي: بركة ماء في آخر وادٍ ضيق بين النخيل والدفلى. يُبلغ مشيًا من مدخل الوادي، في رحلة يوم برفقة مرشد.',
      fr: 'L’une des gueltas les plus célèbres du Tassili : un bassin d’eau au bout d’un canyon étroit, entre palmiers et lauriers-roses. On l’atteint à pied depuis l’entrée du canyon, à la journée, avec un guide.',
    },
  },
  {
    id: 'tamrit',
    photo: 'tamrit',
    icon: 'tree',
    name: { ar: 'سرو التاسيلي «تاروت»', fr: 'Les cyprès « tarout »' },
    where: { ar: 'وادي تامريت، على الهضبة', fr: 'Oued Tamrit, sur le plateau' },
    text: {
      ar: 'أشجار سرو صحراوي لا تنبت في الجزائر إلا على هذه الهضبة، وبعضها عمره مئات أو آلاف السنين. بقي منها نحو مئتي شجرة فقط، فلا توقد نارًا قربها.',
      fr: 'Des cyprès du Sahara qui, en Algérie, ne poussent que sur ce plateau ; certains ont des centaines, voire des milliers d’années. Il en reste environ deux cents : pas de feu près d’eux.',
    },
  },
  {
    id: 'tadrart',
    photo: 'tadrart',
    icon: 'dune',
    name: { ar: 'التادرارت الحمراء', fr: 'La Tadrart rouge' },
    where: { ar: 'رحلة بسيارة رباعية الدفع', fr: 'En 4x4 depuis Djanet' },
    text: {
      ar: 'كثبان حمراء وأقواس صخرية ونقوش قديمة في أحد أجمل مناظر الصحراء. تحتاج يومين أو أكثر مع وكالة معتمدة.',
      fr: 'Dunes rouges, arches de grès et gravures anciennes, parmi les plus beaux paysages du Sahara. Deux jours ou plus avec une agence agréée.',
    },
  },
];

/** "About Tassili n'Ajjer" slides: one figure each. */
export type Fact = { id: string; figure: string; label: L; text: L };

export const ABOUT_TASSILI: Fact[] = [
  {
    id: 'name',
    figure: 'n’Ajjer',
    label: { ar: 'هضبة الأنهار', fr: 'Le plateau des rivières' },
    text: {
      ar: 'معنى «تاسيلي ناجر» بلغة الطوارق. هضبة من الحجر الرملي في جنوب شرق الجزائر، جرت فيها الأنهار حين كانت الصحراء خضراء.',
      fr: 'Le sens de « Tassili n’Ajjer » en tamahaq. Un plateau de grès du sud-est algérien, parcouru de rivières quand le Sahara était vert.',
    },
  },
  {
    id: 'unesco',
    figure: '1982',
    label: { ar: 'تراث عالمي لليونسكو', fr: 'Patrimoine mondial de l’UNESCO' },
    text: {
      ar: 'من المواقع القليلة المسجلة لقيمتها الثقافية والطبيعية معًا: فنّه الصخري ومناظره الجيولوجية.',
      fr: 'L’un des rares sites inscrits à la fois pour leur valeur culturelle et naturelle : son art rupestre et ses paysages géologiques.',
    },
  },
  {
    id: 'area',
    figure: '72 000 km²',
    label: { ar: 'مساحة الحظيرة', fr: 'Superficie du parc' },
    text: {
      ar: 'أكبر من بلدان كثيرة. الدخول إليها يكون برفقة مرشد عبر وكالة سياحية معتمدة.',
      fr: 'Plus grand que bien des pays. On y entre accompagné d’un guide, par une agence agréée.',
    },
  },
  {
    id: 'art',
    figure: '+15 000',
    label: { ar: 'رسم ونقش', fr: 'peintures et gravures' },
    text: {
      ar: 'من أكبر متاحف الفن الصخري في الهواء الطلق في العالم، يحكي آلاف السنين من الصيد والرعي وتبدّل المناخ.',
      fr: 'L’un des plus grands musées d’art rupestre à ciel ouvert, des millénaires de chasse, d’élevage et de climat changeant.',
    },
  },
  {
    id: 'biosphere',
    figure: '1986',
    label: { ar: 'محمية للمحيط الحيوي', fr: 'Réserve de biosphère' },
    text: {
      ar: 'في الأودية والقلتات نباتات وحيوانات نادرة، منها سرو التاسيلي العتيق والودّان (أروي الصحراء).',
      fr: 'Oueds et gueltas abritent une faune et une flore rares, dont le vieux cyprès du Tassili et le mouflon à manchettes.',
    },
  },
];
