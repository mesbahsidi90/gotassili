import type { EssentialArt } from '@/components/essential-art';
import type { L } from '@/i18n';

/** A link inside an essentials page: an app screen (`/planner`, `/offers`, …) or an https page. */
export type EssentialLink = { label: L; to: string };
export type EssentialSection = { title: L; text?: L; points?: L[]; link?: EssentialLink };
export type Essential = { id: EssentialArt; title: L; teaser: L; sections: EssentialSection[]; note?: L };

/**
 * The essentials before a trip: getting there, the travel guide, entry and visa, and the Tassili itself.
 * Facts that change (visa rules, flights) are written cautiously and end with a "check first" note.
 */
export const ESSENTIALS: Essential[] = [
  {
    id: 'arrive',
    title: { ar: 'الوصول إلى وجهتك', fr: 'Se rendre à Djanet', en: 'Getting there' },
    teaser: { ar: 'الطائرة، الطريق، والتنقل في جانت', fr: 'L’avion, la route et les déplacements sur place', en: 'Flights, the road and getting around' },
    sections: [
      {
        title: { ar: 'بالطائرة', fr: 'En avion', en: 'By air' },
        text: {
          ar: 'يخدم جانتَ مطارُ تيسكا (DJG) على بعد نحو 30 كم من المدينة. تربطه رحلات من الجزائر العاصمة مدتها قرابة ثلاث ساعات، ويتغيّر عددها حسب الموسم.',
          fr: 'Djanet est desservie par l’aéroport de Tiska (DJG), à une trentaine de kilomètres de la ville. Des vols le relient à Alger en trois heures environ ; leur fréquence varie selon la saison.',
          en: 'Djanet is served by Tiska airport (DJG), about 30 km from town. Flights link it to Algiers in about three hours; how often they run depends on the season.',
        },
        points: [
          { ar: 'القادمون من الخارج يمرّون عادة بالجزائر العاصمة.', fr: 'Depuis l’étranger, on passe en général par Alger.', en: 'From abroad, you usually connect in Algiers.' },
          { ar: 'في موسم الذروة تنظّم بعض الوكالات رحلات مستأجرة مباشرة.', fr: 'En haute saison, certaines agences affrètent des vols directs.', en: 'In high season, some agencies charter direct flights.' },
          { ar: 'احجز باكرًا لعطلات الشتاء ورأس السنة.', fr: 'Réservez tôt pour les vacances d’hiver et le Nouvel An.', en: 'Book early for the winter holidays and New Year.' },
        ],
      },
      {
        title: { ar: 'بالطريق', fr: 'Par la route', en: 'By road' },
        text: {
          ar: 'يمكن الوصول برًّا عبر إليزي، لكنه طريق صحراوي طويل يحتاج سيارة رباعية الدفع ومرافقة. معظم الزوار يفضّلون الطائرة.',
          fr: 'On peut venir par la route via Illizi, mais c’est un long trajet désertique qui demande un 4×4 et un accompagnement. La plupart des visiteurs prennent l’avion.',
          en: 'You can come by road via Illizi, but it is a long desert drive that needs a 4×4 and an escort. Most visitors fly.',
        },
      },
      {
        title: { ar: 'عند الوصول', fr: 'À l’arrivée', en: 'On arrival' },
        points: [
          { ar: 'تستقبلك الوكالة عادة في المطار بسيارة رباعية الدفع.', fr: 'L’agence vous accueille en général à l’aéroport, en 4×4.', en: 'Your agency usually meets you at the airport with a 4×4.' },
          { ar: 'لا توجد مواصلات عامة إلى المواقع: التنقل يكون مع الوكالة والمرشد.', fr: 'Pas de transport public vers les sites : on s’y rend avec l’agence et le guide.', en: 'There is no public transport to the sites: you travel with your agency and guide.' },
          { ar: 'داخل جانت تجد سيارات أجرة.', fr: 'Dans Djanet, on trouve des taxis.', en: 'In Djanet itself there are taxis.' },
        ],
        link: { label: { ar: 'عروض الوكالات', fr: 'Offres des agences', en: 'Agency offers' }, to: '/offers' },
      },
    ],
    note: { ar: 'مواعيد الرحلات تتغيّر: تأكد منها لدى شركة الطيران أو وكالتك.', fr: 'Les horaires changent : vérifiez-les auprès de la compagnie ou de votre agence.', en: 'Schedules change: check with the airline or your agency.' },
  },
  {
    id: 'guide',
    title: { ar: 'دليل السفر', fr: 'Guide du voyageur', en: 'Travel guide' },
    teaser: { ar: 'الموسم، المال، الاتصال، والسلامة', fr: 'Saison, argent, réseau et sécurité', en: 'Season, money, signal and safety' },
    sections: [
      {
        title: { ar: 'أفضل موسم', fr: 'La meilleure saison', en: 'Best season' },
        text: {
          ar: 'من أكتوبر إلى أبريل: نهار معتدل وليالٍ باردة، قد تقترب من الصفر على الهضبة في ديسمبر ويناير. الصيف حار جدًا ولا يُنصح فيه بالرحلات الطويلة.',
          fr: 'D’octobre à avril : journées douces et nuits fraîches, proches de zéro sur le plateau en décembre et janvier. L’été est très chaud et peu adapté aux longues randonnées.',
          en: 'October to April: mild days and cold nights, close to freezing on the plateau in December and January. Summer is very hot and not suited to long treks.',
        },
      },
      {
        title: { ar: 'المال', fr: 'L’argent', en: 'Money' },
        points: [
          { ar: 'العملة هي الدينار الجزائري (DZD).', fr: 'La monnaie est le dinar algérien (DZD).', en: 'The currency is the Algerian dinar (DZD).' },
          { ar: 'احمل نقودًا كافية: الصرّافات قليلة والبطاقات نادرًا ما تُقبل.', fr: 'Prévoyez du liquide : les distributeurs sont rares et la carte peu acceptée.', en: 'Bring cash: cash machines are rare and cards are seldom accepted.' },
          { ar: 'صرّف العملة في البنوك أو المكاتب المعتمدة.', fr: 'Changez dans les banques ou bureaux agréés.', en: 'Change money at banks or licensed exchange offices.' },
        ],
      },
      {
        title: { ar: 'الهاتف والإنترنت', fr: 'Téléphone et internet', en: 'Phone and internet' },
        text: {
          ar: 'في جانت تغطية للهاتف والإنترنت، أما على الهضبة وفي الصحراء فلا شبكة. حمّل جولات 360 مسبقًا، فالخريطة في التطبيق تعمل دون إنترنت.',
          fr: 'Djanet a du réseau et internet ; sur le plateau et dans le désert, il n’y en a pas. Téléchargez les visites 360° avant de partir : la carte de l’application marche hors ligne.',
          en: 'Djanet has phone signal and internet; on the plateau and in the desert there is none. Download the 360° tours beforehand: the app’s map works offline.',
        },
        link: { label: { ar: 'الخريطة', fr: 'La carte', en: 'The map' }, to: '/map' },
      },
      {
        title: { ar: 'الصحة والسلامة', fr: 'Santé et sécurité', en: 'Health and safety' },
        points: [
          { ar: 'اشرب كثيرًا، واحمِ نفسك من الشمس.', fr: 'Buvez beaucoup et protégez-vous du soleil.', en: 'Drink plenty and protect yourself from the sun.' },
          { ar: 'تأمين سفر يشمل الإجلاء الطبي.', fr: 'Une assurance voyage avec rapatriement.', en: 'Travel insurance that covers medical evacuation.' },
          { ar: 'أرقام الطوارئ: الحماية المدنية 14، الشرطة 17.', fr: 'Urgences : Protection civile 14, Police 17.', en: 'Emergency: Civil Protection 14, Police 17.' },
        ],
      },
      {
        title: { ar: 'احترام المكان وأهله', fr: 'Respecter les lieux et les gens', en: 'Respect the place and its people' },
        points: [
          { ar: 'لا تلمس الرسوم الصخرية ولا تبلّلها لتصويرها.', fr: 'Ne touchez pas les peintures et ne les mouillez pas pour les photographier.', en: 'Don’t touch the paintings or wet them for photos.' },
          { ar: 'لا تأخذ حجرًا ولا أداة أثرية، ولا تترك أي نفايات.', fr: 'N’emportez ni pierre ni outil ancien, et ne laissez aucun déchet.', en: 'Take no stones or ancient tools, and leave no rubbish.' },
          { ar: 'استأذن قبل تصوير الناس، والبس لباسًا محتشمًا.', fr: 'Demandez avant de photographier quelqu’un et portez une tenue couvrante.', en: 'Ask before photographing people, and dress modestly.' },
        ],
        link: { label: { ar: 'قائمة ما تحمله', fr: 'La liste des affaires', en: 'The packing list' }, to: '/planner' },
      },
    ],
  },
  {
    id: 'visa',
    title: { ar: 'متطلبات الدخول والتأشيرة', fr: 'Entrée et visa', en: 'Entry and visa' },
    teaser: { ar: 'ما تحتاجه قبل السفر', fr: 'Ce qu’il faut avant de partir', en: 'What you need before you go' },
    sections: [
      {
        title: { ar: 'المواطنون الجزائريون', fr: 'Citoyens algériens', en: 'Algerian citizens' },
        text: {
          ar: 'تكفي بطاقة التعريف الوطنية للسفر إلى جانت. زيارة الحظيرة تحتاج مرشدًا معتمدًا كغيرك من الزوار.',
          fr: 'La carte nationale d’identité suffit pour aller à Djanet. La visite du parc se fait, comme pour tous, avec un guide agréé.',
          en: 'A national ID card is enough to travel to Djanet. Visiting the park needs a licensed guide, as for everyone.',
        },
      },
      {
        title: { ar: 'الزوار الأجانب', fr: 'Visiteurs étrangers', en: 'Foreign visitors' },
        text: {
          ar: 'تحتاج معظم الجنسيات إلى تأشيرة. هناك طريقتان:',
          fr: 'La plupart des nationalités ont besoin d’un visa. Deux possibilités :',
          en: 'Most nationalities need a visa. There are two ways:',
        },
        points: [
          {
            ar: 'تأشيرة من قنصلية الجزائر في بلدك قبل السفر، مع حجز فندق أو دعوة من وكالة.',
            fr: 'Un visa au consulat d’Algérie de votre pays, avant le départ, avec une réservation d’hôtel ou une invitation d’agence.',
            en: 'A visa from the Algerian consulate in your country before you travel, with a hotel booking or an agency invitation.',
          },
          {
            ar: 'تأشيرة الصحراء عند الوصول: للرحلات المنظّمة إلى الجنوب، ومنه جانت. تقدّم وكالة جزائرية معتمدة ملفك مسبقًا، وتُسلَّم التأشيرة في المطار وتُدفع رسومها هناك.',
            fr: 'Le visa Sahara à l’arrivée : pour les voyages organisés dans le Sud, dont Djanet. Une agence algérienne agréée dépose votre dossier à l’avance ; le visa est délivré et payé à l’aéroport.',
            en: 'The Sahara visa on arrival: for organised trips to the south, including Djanet. A licensed Algerian agency files your request in advance; the visa is issued and paid for at the airport.',
          },
        ],
      },
      {
        title: { ar: 'الوثائق', fr: 'Les documents', en: 'Documents' },
        points: [
          { ar: 'جواز سفر صالح ستة أشهر على الأقل.', fr: 'Un passeport valable au moins six mois.', en: 'A passport valid for at least six months.' },
          { ar: 'تأكيد الحجز أو دعوة الوكالة.', fr: 'La confirmation de réservation ou l’invitation de l’agence.', en: 'Your booking confirmation or the agency invitation.' },
          { ar: 'تأمين سفر.', fr: 'Une assurance voyage.', en: 'Travel insurance.' },
        ],
      },
      {
        title: { ar: 'تصريح الحظيرة', fr: 'Le permis du parc', en: 'The park permit' },
        text: {
          ar: 'زيارة حظيرة الطاسيلي ناجر تحتاج مرشدًا معتمدًا وتصريحًا من ديوان الحظيرة في جانت، وتتكفّل به الوكالة عادة.',
          fr: 'La visite du parc du Tassili n’Ajjer demande un guide agréé et un permis de l’Office du parc à Djanet ; l’agence s’en charge en général.',
          en: 'Visiting the Tassili n’Ajjer park needs a licensed guide and a permit from the park office in Djanet; your agency usually arranges it.',
        },
        link: { label: { ar: 'الوكالات المعتمدة', fr: 'Les agences agréées', en: 'Licensed agencies' }, to: '/offers' },
      },
    ],
    note: {
      ar: 'تتغيّر القواعد وتختلف حسب الجنسية: تأكد منها لدى سفارة الجزائر أو وكالتك قبل الحجز.',
      fr: 'Les règles changent et varient selon la nationalité : vérifiez auprès de l’ambassade d’Algérie ou de votre agence avant de réserver.',
      en: 'Rules change and depend on your nationality: check with the Algerian embassy or your agency before booking.',
    },
  },
  {
    id: 'about',
    title: { ar: 'حول التاسيلي', fr: 'À propos du Tassili', en: 'About the Tassili' },
    teaser: { ar: 'المكان، أهله، وتاريخه', fr: 'Le lieu, ses habitants, son histoire', en: 'The place, its people, its story' },
    sections: [
      {
        title: { ar: 'المكان', fr: 'Le lieu', en: 'The place' },
        text: {
          ar: 'هضبة من الحجر الرملي في جنوب شرق الجزائر، تحيط بواحة جانت. حظيرتها الوطنية تمتد على أكثر من 72 ألف كم²، وهي مسجّلة في التراث العالمي لليونسكو منذ 1982 لقيمتها الطبيعية والثقافية معًا.',
          fr: 'Un plateau de grès au sud-est de l’Algérie, autour de l’oasis de Djanet. Son parc national couvre plus de 72 000 km² ; il est inscrit au patrimoine mondial de l’UNESCO depuis 1982, à la fois pour la nature et la culture.',
          en: 'A sandstone plateau in south-eastern Algeria, around the oasis of Djanet. Its national park covers more than 72,000 km² and has been a UNESCO World Heritage site since 1982, for both its nature and its culture.',
        },
      },
      {
        title: { ar: 'الفن الصخري', fr: 'L’art rupestre', en: 'The rock art' },
        text: {
          ar: 'أكثر من 15 ألف رسم ونقش تروي آلاف السنين من حياة الصحراء حين كانت خضراء: حيوانات كبيرة، رعاة وقطعان، ثم الخيول والجمال.',
          fr: 'Plus de 15 000 peintures et gravures racontent des millénaires de vie quand le Sahara était vert : grande faune, pasteurs et troupeaux, puis chevaux et dromadaires.',
          en: 'More than 15,000 paintings and engravings tell thousands of years of life from when the Sahara was green: big wild animals, herders and their cattle, then horses and camels.',
        },
        link: { label: { ar: 'الخط الزمني', fr: 'La frise chronologique', en: 'The timeline' }, to: '/timeline' },
      },
      {
        title: { ar: 'أهل المكان', fr: 'Ses habitants', en: 'Its people' },
        text: {
          ar: 'يسكن المنطقة طوارق كل أجّر، ولغتهم التماهق وتُكتب بحروف التيفيناغ. يحتفل أهل جانت كل عام بالسبيبة، وهي مسجّلة في التراث اللامادي لليونسكو.',
          fr: 'La région est le pays des Touaregs Kel Ajjer, qui parlent le tamahaq et l’écrivent en tifinagh. Chaque année, Djanet fête la Sebeïba, inscrite au patrimoine immatériel de l’UNESCO.',
          en: 'This is the land of the Kel Ajjer Tuareg, who speak Tamahaq and write it in Tifinagh. Each year Djanet celebrates the Sebeiba, on UNESCO’s intangible heritage list.',
        },
      },
    ],
  },
];
