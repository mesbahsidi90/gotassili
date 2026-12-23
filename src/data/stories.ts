import { PHOTOS, type Photo, type PhotoKey } from '@/data/photos';
import type { L } from '@/i18n';

/**
 * Where a story button goes: `site:<id>`, `offers`, `planner`, `map`, `news`, `timeline`,
 * or a web address (https://…). Kept as plain text so the dashboard can store it.
 */
export type StoryLink = { label: L; to: string };
/** One full-screen story: a photo (an app photo key or an https:// image), a short line, an optional button. */
export type StorySlide = { photo: string; title: L; text: L; link?: StoryLink; credit?: string; /** a film (one https:// address per language) played instead of the photo */ video?: L };
/** A bubble in the stories row at the top of the home screen. */
export type StoryGroup = { id: string; label: L; cover: string; slides: StorySlide[] };

/** The films' own pictures, by story photo value (the dashboard's copy of this list is admin/src/photos.ts). */
const FILMS: Record<string, number> = {
  film: require('@/assets/film/jebrine.jpg'),
  'film-ksour': require('@/assets/film/ksour.jpg'),
  'film-imzad': require('@/assets/film/imzad.jpg'),
  'film-crocodile': require('@/assets/film/crocodile.jpg'),
};

/** The picture behind a story photo value, with its credit line. Unknown values fall back to the hero photo. */
export function storyImage(photo: string): { source: number | { uri: string }; credit: string } {
  if (/^https:\/\//.test(photo)) return { source: { uri: photo }, credit: '' };
  if (photo in FILMS) return { source: FILMS[photo], credit: '' };
  const p: Photo = PHOTOS[photo as PhotoKey] ?? PHOTOS.hero;
  return { source: p.src, credit: `© ${p.author} · ${p.license}` };
}

const site = (id: string): StoryLink => ({
  label: { ar: 'اكتشف الموقع', fr: 'Découvrir le site', en: 'Explore the site' },
  to: `site:${id}`,
});

/** A film of film/make-film.mjs, one copy per language. */
const film = (name: string): L => {
  const url = (lang: string) => `https://go-tassili.web.app/site/film/${name}-${lang}-phone.mp4`;
  return { ar: url('ar'), fr: url('fr'), en: url('en') };
};
/**
 * The five bubbles, each one broad enough to take more slides: tales (films), rock art, nature, people, the trip.
 * The ids are older than the names: installed apps and the dashboard's documents already use them.
 */
export const STORIES: StoryGroup[] = [
  {
    id: 'jebrine',
    label: { ar: 'حكايات', fr: 'Récits', en: 'Stories' },
    cover: 'film',
    slides: [
      {
        photo: 'film',
        video: film('jebrine'),
        title: { ar: 'جبرين، الدليل الذي عرف الطريق', fr: 'Jebrine, le guide qui connaissait le chemin', en: 'Jebrine, the guide who knew the way' },
        text: {
          ar: 'قصة الدليل الطارقي الذي رافق بعثة هنري لوط إلى رسوم التاسيلي سنة 1956.',
          fr: 'L’histoire du guide touareg qui accompagna la mission d’Henri Lhote vers les peintures du Tassili en 1956.',
          en: 'The story of the Tuareg guide who accompanied Henri Lhote’s expedition to the Tassili paintings in 1956.',
        },
        link: site('sefar'),
        credit: 'GoTassili',
      },
      {
        photo: 'film-ksour',
        video: film('ksour'),
        title: { ar: 'قصور جانت، بدأت بغرفة واحدة', fr: 'Les ksour de Djanet, nés d’une seule pièce', en: 'The ksour of Djanet, begun with a single room' },
        text: {
          ar: 'كيف كبرت غرفة على مرتفع حتى صارت ثلاثة قصور، كما يروي أهل جانت.',
          fr: 'Comment une pièce bâtie sur une hauteur devint trois ksour, selon les gens de Djanet.',
          en: 'How one room on a height grew into three ksour, as the people of Djanet tell it.',
        },
        link: { label: { ar: 'خطط رحلتك', fr: 'Préparer le voyage', en: 'Plan your trip' }, to: 'planner' },
        credit: 'GoTassili',
      },
      {
        photo: 'film-imzad',
        video: film('imzad'),
        title: { ar: 'الإمزاد، اللحن الذي أوقف الحرب', fr: 'L’imzad, la mélodie qui arrêta la guerre', en: 'The imzad, the melody that stopped a war' },
        text: {
          ar: 'أسطورة طارقية عن امرأة عزفت بين جيشين، فسقطت السيوف.',
          fr: 'Une légende touarègue : une femme joua entre deux armées, et les épées tombèrent.',
          en: 'A Tuareg legend: a woman played between two armies, and the swords fell.',
        },
        credit: 'GoTassili',
      },
      {
        photo: 'film-crocodile',
        video: film('crocodile'),
        title: { ar: 'آخر تمساح في قلب الصحراء', fr: 'Le dernier crocodile du Sahara central', en: 'The last crocodile in the heart of the Sahara' },
        text: {
          ar: 'عاشت التماسيح في برك إهرير حتى القرن العشرين. هذه قصتها.',
          fr: 'Des crocodiles vécurent dans les vasques d’Iherir jusqu’au XXe siècle. Voici leur histoire.',
          en: 'Crocodiles lived in the pools of Iherir until the 20th century. This is their story.',
        },
        link: site('iherir'),
        credit: 'GoTassili',
      },
    ],
  },
  {
    id: 'art',
    label: { ar: 'نقوش', fr: 'Gravures', en: 'Rock art' },
    cover: 'sefar',
    slides: [
      {
        photo: 'sefar',
        title: { ar: 'سفار، مدينة الحجر', fr: 'Séfar, la ville de pierre', en: 'Sefar, the stone city' },
        text: {
          ar: 'شوارع من الصخر الرملي وآلاف الرسوم، منها «الإله الكبير» من عهد الرؤوس المستديرة.',
          fr: 'Des rues de grès et des milliers de peintures, dont le « Grand Dieu » des Têtes rondes.',
          en: 'Sandstone streets and thousands of paintings, including the “Great God” of the Round Heads.',
        },
        link: site('sefar'),
      },
      {
        photo: 'jabbaren',
        title: { ar: 'جبارين، أرض العمالقة', fr: 'Jabbaren, le pays des géants', en: 'Jabbaren, land of giants' },
        text: {
          ar: 'رعاة وقطعان أبقار مرسومة على الجدران، تحكي زمن كانت فيه الصحراء خضراء.',
          fr: 'Bergers et troupeaux peints sur les parois racontent un Sahara encore vert.',
          en: 'Herders and herds painted on the walls tell of a Sahara that was still green.',
        },
        link: site('jabbaren'),
      },
      {
        photo: 'tin',
        title: { ar: 'تين تازاريفت', fr: 'Tin Tazarift', en: 'Tin Tazarift' },
        text: {
          ar: 'غابة من الصخور المنحوتة بالريح، وفي ظلالها ملاجئ مرسومة منذ آلاف السنين.',
          fr: 'Une forêt de rochers sculptés par le vent, et dans leur ombre des abris peints il y a des millénaires.',
          en: 'A forest of wind-carved rocks, with painted shelters in their shade, thousands of years old.',
        },
        link: site('tin'),
      },
      {
        photo: 'vache',
        title: { ar: 'البقرة الباكية', fr: 'La Vache qui pleure', en: 'The Weeping Cow' },
        text: {
          ar: 'أبقار منقوشة على صخرة قرب جانت، تبدو كأنها تبكي. يظهر النقش أوضح مع ضوء الصباح أو آخر النهار.',
          fr: 'Des vaches gravées sur un rocher près de Djanet, qui semblent pleurer. Mieux visibles en lumière rasante.',
          en: 'Cows engraved on a rock near Djanet that seem to weep. Best seen in the low light of morning or evening.',
        },
        link: site('vache'),
      },
    ],
  },
  {
    id: 'dunes',
    label: { ar: 'طبيعة', fr: 'Nature', en: 'Nature' },
    cover: 'admer',
    slides: [
      {
        photo: 'admer',
        title: { ar: 'عرق أدمر', fr: 'L’erg Admer', en: 'Erg Admer' },
        text: {
          ar: 'بحر من الكثبان جنوب جانت. اصعد كثيبًا قبل الغروب وشاهد الرمل يتحول إلى ذهب.',
          fr: 'Une mer de dunes au sud de Djanet. Montez sur une dune avant le coucher du soleil et regardez le sable devenir or.',
          en: 'A sea of dunes south of Djanet. Climb a dune before sunset and watch the sand turn to gold.',
        },
        link: site('admer'),
      },
      {
        photo: 'tadrart',
        title: { ar: 'التادرارت الحمراء', fr: 'La Tadrart rouge', en: 'The red Tadrart' },
        text: {
          ar: 'رمال حمراء وأقواس صخرية عملاقة جنوب شرق جانت، من أجمل مناظر الصحراء الكبرى.',
          fr: 'Sables rouges et arches géantes au sud-est de Djanet, parmi les plus beaux paysages du Sahara.',
          en: 'Red sands and giant rock arches south-east of Djanet, among the finest landscapes of the Sahara.',
        },
      },
      {
        photo: 'iherir',
        title: { ar: 'قلتة إهرير', fr: 'La guelta d’Iherir', en: 'The guelta of Iherir' },
        text: {
          ar: 'برك ماء دائمة في وادٍ عميق، ونخيل وعشب أخضر وسط الحجر. مكان نادر في الصحراء.',
          fr: 'Des vasques d’eau permanentes au fond d’un canyon, palmiers et herbe verte dans la pierre.',
          en: 'Permanent pools at the bottom of a canyon, palms and green grass among the rocks.',
        },
        link: site('iherir'),
      },
      {
        photo: 'tamrit',
        title: { ar: 'سرو التاسيلي', fr: 'Le cyprès du Tassili', en: 'The Tassili cypress' },
        text: {
          ar: 'شجرة «تاروت» لا تنبت إلا هنا، ومن أندر أشجار العالم. بعضها عاش آلاف السنين.',
          fr: 'Le « tarout » ne pousse qu’ici, l’un des arbres les plus rares au monde. Certains ont des millénaires.',
          en: 'The “tarout” grows only here, one of the rarest trees in the world. Some are thousands of years old.',
        },
      },
    ],
  },
  {
    id: 'culture',
    label: { ar: 'أهلنا', fr: 'Les gens', en: 'People' },
    cover: 'sebiba',
    slides: [
      {
        photo: 'ksour',
        title: { ar: 'القصور الثلاثة', fr: 'Les trois ksour', en: 'The three ksour' },
        text: {
          ar: 'أزلواز والميهان وأجاهيل: قرى من الطين والحجر. من أعلى الميهان تطل على الواحة كلها.',
          fr: 'Azelouaz, El Mihan et Adjahil : des villages de terre et de pierre. Du haut d’El Mihan, toute l’oasis.',
          en: 'Azelouaz, El Mihan and Adjahil: villages of earth and stone. From the top of El Mihan, the whole oasis.',
        },
      },
      {
        photo: 'oasis',
        title: { ar: 'واحة وادي إجريو', fr: 'L’oasis de l’oued Idjeriou', en: 'The Oued Idjeriou oasis' },
        text: {
          ar: 'نخيل وبساتين في قلب الصحراء. تمشَّ في الصباح الباكر حين يكون الظل باردًا.',
          fr: 'Palmiers et jardins au cœur du désert. Promenez-vous tôt le matin, à l’ombre fraîche.',
          en: 'Palms and gardens in the heart of the desert. Walk early in the morning, in the cool shade.',
        },
      },
      {
        photo: 'sebiba',
        title: { ar: 'السبيبة', fr: 'La Sebiba', en: 'The Sebiba' },
        text: {
          ar: 'رقص وطبول وأزياء تقليدية كل عام في عاشوراء. مسجلة في التراث الثقافي غير المادي لليونسكو.',
          fr: 'Danses, tambours et costumes chaque année à l’Achoura. Inscrite au patrimoine immatériel de l’UNESCO.',
          en: 'Dances, drums and costumes every year at Ashura. Listed as UNESCO intangible heritage.',
        },
      },
      {
        photo: 'imzad',
        title: { ar: 'الإمزاد', fr: 'L’imzad', en: 'The imzad' },
        text: {
          ar: 'كمان بوتر واحد تعزفه النساء الطوارق، وألحانه ترافق الشعر والحكايات.',
          fr: 'Une vièle à une corde jouée par les femmes touarègues, qui accompagne la poésie et les récits.',
          en: 'A one-string fiddle played by Tuareg women, accompanying poetry and stories.',
        },
      },
      {
        photo: 'tea',
        title: { ar: 'ثلاث كؤوس شاي', fr: 'Trois verres de thé', en: 'Three glasses of tea' },
        text: {
          ar: 'الأولى مرّة كالحياة، والثانية حلوة كالحب، والثالثة خفيفة كالموت. لا ترفض الدعوة.',
          fr: 'Le premier amer comme la vie, le deuxième doux comme l’amour, le troisième léger comme la mort.',
          en: 'The first bitter as life, the second sweet as love, the third light as death. Never refuse.',
        },
      },
    ],
  },
  {
    id: 'tips',
    label: { ar: 'رحلتك', fr: 'Votre voyage', en: 'Your trip' },
    cover: 'hero',
    slides: [
      {
        photo: 'hero',
        title: { ar: 'متى تزور؟', fr: 'Quand venir ?', en: 'When to come?' },
        text: {
          ar: 'من أكتوبر إلى أبريل: نهار معتدل وليالٍ باردة. الصيف حار جدًا على الهضبة.',
          fr: 'D’octobre à avril : journées douces et nuits fraîches. L’été est très chaud sur le plateau.',
          en: 'October to April: mild days and cool nights. Summer is very hot on the plateau.',
        },
        link: { label: { ar: 'خطط رحلتك', fr: 'Préparer le voyage', en: 'Plan your trip' }, to: 'planner' },
      },
      {
        photo: 'jabbaren',
        title: { ar: 'مع مرشد دائمًا', fr: 'Toujours avec un guide', en: 'Always with a guide' },
        text: {
          ar: 'الهضبة حظيرة وطنية، وزيارتها تكون مع وكالة معتمدة ومرشد محلي.',
          fr: 'Le plateau est un parc national : on le visite avec une agence agréée et un guide local.',
          en: 'The plateau is a national park: visit it with a licensed agency and a local guide.',
        },
        link: { label: { ar: 'رحلات الوكالات', fr: 'Les circuits', en: 'Agency trips' }, to: 'offers' },
      },
      {
        photo: 'sefar',
        title: { ar: 'انظر ولا تلمس', fr: 'Regarder sans toucher', en: 'Look, don’t touch' },
        text: {
          ar: 'لا تلمس الرسوم ولا تبللها لتصويرها: الماء والزيت يمحوانها. صوّرها كما هي.',
          fr: 'Ne touchez pas les peintures et ne les mouillez pas pour la photo : l’eau et la peau les effacent.',
          en: 'Do not touch the paintings or wet them for a photo: water and skin erase them.',
        },
      },
      {
        photo: 'hero',
        title: { ar: 'ليلة تحت النجوم', fr: 'Une nuit sous les étoiles', en: 'A night under the stars' },
        text: {
          ar: 'بعيدًا عن أضواء المدن تظهر مجرة درب التبانة بوضوح. خذ غطاءً دافئًا، فليالي الشتاء باردة.',
          fr: 'Loin des villes, la Voie lactée se voit à l’œil nu. Prenez une couverture : les nuits d’hiver sont froides.',
          en: 'Far from city lights the Milky Way is clear to the eye. Bring a warm blanket: winter nights are cold.',
        },
      },
    ],
  },
];

/** The former "Djanet" bubble: its slides are now under nature and people. While the dashboard still publishes it, the tales are added in front. */
export const OLD_STORY = 'djanet';
