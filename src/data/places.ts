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
    name: { ar: 'القصور الثلاثة', fr: 'Les trois ksour', en: 'The three ksour' },
    where: { ar: 'في واحة جانت', fr: 'Dans l’oasis de Djanet', en: 'In the oasis of Djanet' },
    text: {
      ar: 'أزلواز والميهان وأجاهيل: قرى جانت العتيقة بالطين والحجر على ضفاف الوادي. الميهان بينهما في المنتصف، ومن أعلاه تطل على الواحة كلها. هنا تقام احتفالات السبيبة.',
      fr: 'Azelouaz, El Mihan et Adjahil : les vieux villages de terre et de pierre de Djanet, au bord de l’oued. El Mihan, entre les deux autres, domine toute l’oasis. C’est ici qu’a lieu la Sebiba.',
      en: 'Azelouaz, El Mihan and Adjahil: the old earth-and-stone villages of Djanet, on the banks of the wadi. El Mihan, between the other two, overlooks the whole oasis. This is where the Sebiba takes place.',
    },
  },
  {
    id: 'museum',
    icon: 'museum',
    name: { ar: 'متحف التاسيلي', fr: 'Musée du Tassili', en: 'Tassili Museum' },
    where: { ar: 'وسط جانت', fr: 'Centre de Djanet', en: 'Centre of Djanet' },
    text: {
      ar: 'بداية جيدة قبل الصعود إلى الهضبة: معروضات عن الفن الصخري والحياة في التاسيلي وأهله.',
      fr: 'Un bon début avant de monter sur le plateau : expositions sur l’art rupestre, la vie au Tassili et ses habitants.',
      en: 'A good start before climbing to the plateau: exhibits on rock art, life in the Tassili and its people.',
    },
  },
  {
    id: 'oasis',
    photo: 'oasis',
    icon: 'palm',
    name: { ar: 'واحة جانت', fr: 'La palmeraie de Djanet', en: 'The palm grove of Djanet' },
    where: { ar: 'وادي إدجريو', fr: 'Oued Idjeriou', en: 'Oued Idjeriou' },
    text: {
      ar: 'نخيل وبساتين في وادٍ بين جبال التاسيلي ورمال عرق أدمر. نزهة هادئة عند الغروب، مع سوق جانت وحرفييها.',
      fr: 'Palmiers et jardins dans une vallée entre les falaises du Tassili et les dunes de l’erg Admer. Une balade paisible au coucher du soleil, avec le marché et ses artisans.',
      en: 'Palm trees and gardens in a valley between the Tassili cliffs and the dunes of Erg Admer. A peaceful walk at sunset, with the market and its craftspeople.',
    },
  },
  {
    id: 'essendilene',
    icon: 'water',
    name: { ar: 'قلتة إسنديلن', fr: 'Guelta d’Essendilène', en: 'Guelta of Essendilene' },
    where: { ar: 'شمال جانت', fr: 'Au nord de Djanet', en: 'North of Djanet' },
    text: {
      ar: 'من أشهر قلتات التاسيلي: بركة ماء في آخر وادٍ ضيق بين النخيل والدفلى. يُبلغ مشيًا من مدخل الوادي، في رحلة يوم برفقة مرشد.',
      fr: 'L’une des gueltas les plus célèbres du Tassili : un bassin d’eau au bout d’un canyon étroit, entre palmiers et lauriers-roses. On l’atteint à pied depuis l’entrée du canyon, à la journée, avec un guide.',
      en: 'One of the most famous gueltas of the Tassili: a pool of water at the end of a narrow canyon, among palms and oleanders. Reached on foot from the canyon entrance, as a day trip with a guide.',
    },
  },
  {
    id: 'tamrit',
    photo: 'tamrit',
    icon: 'tree',
    name: { ar: 'سرو التاسيلي «تاروت»', fr: 'Les cyprès « tarout »', en: 'The “tarout” cypresses' },
    where: { ar: 'وادي تامريت، على الهضبة', fr: 'Oued Tamrit, sur le plateau', en: 'Oued Tamrit, on the plateau' },
    text: {
      ar: 'أشجار سرو صحراوي لا تنبت في الجزائر إلا على هذه الهضبة، وبعضها عمره مئات أو آلاف السنين. بقي منها نحو مئتي شجرة فقط، فلا توقد نارًا قربها.',
      fr: 'Des cyprès du Sahara qui, en Algérie, ne poussent que sur ce plateau ; certains ont des centaines, voire des milliers d’années. Il en reste environ deux cents : pas de feu près d’eux.',
      en: 'Saharan cypresses that, in Algeria, grow only on this plateau; some are hundreds or even thousands of years old. About two hundred remain: no fires near them.',
    },
  },
  {
    id: 'tadrart',
    photo: 'tadrart',
    icon: 'dune',
    name: { ar: 'التادرارت الحمراء', fr: 'La Tadrart rouge', en: 'The red Tadrart' },
    where: { ar: 'رحلة بسيارة رباعية الدفع', fr: 'En 4x4 depuis Djanet', en: 'By 4x4 from Djanet' },
    text: {
      ar: 'كثبان حمراء وأقواس صخرية ونقوش قديمة في أحد أجمل مناظر الصحراء. تحتاج يومين أو أكثر مع وكالة معتمدة.',
      fr: 'Dunes rouges, arches de grès et gravures anciennes, parmi les plus beaux paysages du Sahara. Deux jours ou plus avec une agence agréée.',
      en: 'Red dunes, sandstone arches and ancient engravings, among the most beautiful landscapes of the Sahara. Two days or more with a licensed agency.',
    },
  },
];

/** "About Tassili n'Ajjer" slides: one figure each. */
export type Fact = { id: string; figure: string; label: L; text: L };

export const ABOUT_TASSILI: Fact[] = [
  {
    id: 'name',
    figure: 'n’Ajjer',
    label: { ar: 'هضبة الأنهار', fr: 'Le plateau des rivières', en: 'The plateau of rivers' },
    text: {
      ar: 'معنى «تاسيلي ناجر» بلغة الطوارق. هضبة من الحجر الرملي في جنوب شرق الجزائر، جرت فيها الأنهار حين كانت الصحراء خضراء.',
      fr: 'Le sens de « Tassili n’Ajjer » en tamahaq. Un plateau de grès du sud-est algérien, parcouru de rivières quand le Sahara était vert.',
      en: 'The meaning of “Tassili n’Ajjer” in Tamahaq. A sandstone plateau in south-eastern Algeria, crossed by rivers when the Sahara was green.',
    },
  },
  {
    id: 'unesco',
    figure: '1982',
    label: { ar: 'تراث عالمي لليونسكو', fr: 'Patrimoine mondial de l’UNESCO', en: 'UNESCO World Heritage' },
    text: {
      ar: 'من المواقع القليلة المسجلة لقيمتها الثقافية والطبيعية معًا: فنّه الصخري ومناظره الجيولوجية.',
      fr: 'L’un des rares sites inscrits à la fois pour leur valeur culturelle et naturelle : son art rupestre et ses paysages géologiques.',
      en: 'One of the few sites listed for both its cultural and natural value: its rock art and its geological landscapes.',
    },
  },
  {
    id: 'area',
    figure: '72 000 km²',
    label: { ar: 'مساحة الحظيرة', fr: 'Superficie du parc', en: 'Area of the park' },
    text: {
      ar: 'أكبر من بلدان كثيرة. الدخول إليها يكون برفقة مرشد عبر وكالة سياحية معتمدة.',
      fr: 'Plus grand que bien des pays. On y entre accompagné d’un guide, par une agence agréée.',
      en: 'Larger than many countries. You enter it with a guide, through a licensed agency.',
    },
  },
  {
    id: 'art',
    figure: '+15 000',
    label: { ar: 'رسم ونقش', fr: 'peintures et gravures', en: 'paintings and engravings' },
    text: {
      ar: 'من أكبر متاحف الفن الصخري في الهواء الطلق في العالم، يحكي آلاف السنين من الصيد والرعي وتبدّل المناخ.',
      fr: 'L’un des plus grands musées d’art rupestre à ciel ouvert, des millénaires de chasse, d’élevage et de climat changeant.',
      en: 'One of the largest open-air museums of rock art: thousands of years of hunting, herding and changing climate.',
    },
  },
  {
    id: 'biosphere',
    figure: '1986',
    label: { ar: 'محمية للمحيط الحيوي', fr: 'Réserve de biosphère', en: 'Biosphere reserve' },
    text: {
      ar: 'في الأودية والقلتات نباتات وحيوانات نادرة، منها سرو التاسيلي العتيق والودّان (أروي الصحراء).',
      fr: 'Oueds et gueltas abritent une faune et une flore rares, dont le vieux cyprès du Tassili et le mouflon à manchettes.',
      en: 'Wadis and gueltas shelter rare wildlife and plants, including the ancient Tassili cypress and the Barbary sheep.',
    },
  },
];
