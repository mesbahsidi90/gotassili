import type { L } from '@/i18n';

/** Interface text in every app language. ⁦…⁩ keeps "360°" in one piece inside Arabic. */
export const S = {
  tabs: {
    experiences: { ar: 'التجارب', fr: 'Expériences' },
    visit: { ar: 'الزيارة', fr: 'Visiter' },
    settings: { ar: 'الإعدادات', fr: 'Réglages' },
    language: { ar: 'اللغة', fr: 'Langue' },
  },
  welcome: {
    prompt: 'لتبدأ رحلتك، اختر لغتك\nPour commencer, choisissez votre langue',
  },
  howto: {
    eyebrow: { ar: 'كيف تستخدم', fr: 'Comment utiliser' },
    title: { ar: 'التطبيق', fr: 'l’application' },
    steps: [
      {
        icon: 'giraffe',
        text: { ar: 'تصفّح مواقع التاسيلي وتعرّف على قصصها، من الرسوم الصخرية إلى الكثبان والواحات.', fr: 'Parcourez les sites du Tassili et découvrez leur histoire, des peintures rupestres aux dunes et aux oasis.' },
      },
      {
        icon: 'globe',
        text: { ar: 'ادخل أي موقع في جولة ⁦360°⁩، واسحب بإصبعك لتنظر حولك.', fr: 'Entrez dans chaque site en visite 360°, et faites glisser le doigt pour regarder autour de vous.' },
      },
      {
        icon: 'hotspot',
        text: { ar: 'اضغط على النقاط المرقّمة لتكتشف ما تخفيه الصخور، واجمع أختام جواز التاسيلي.', fr: 'Touchez les points numérotés pour découvrir ce que cachent les roches, et collectez les tampons du passeport du Tassili.' },
      },
    ],
    next: { ar: 'التالي', fr: 'Suivant' },
    done: { ar: 'فهمت!', fr: 'Compris !' },
    skip: { ar: 'تخطَّ', fr: 'Passer' },
  },
  experiences: {
    sites: { ar: 'المواقع', fr: 'Les sites' },
    culture: { ar: 'ثقافة حيّة', fr: 'Une culture vivante' },
    unesco: { ar: 'تراث اليونسكو', fr: 'Patrimoine UNESCO' },
    passport: { ar: 'جواز التاسيلي', fr: 'Passeport du Tassili' },
    passportHint: { ar: 'افتح جولة أي موقع لتحصل على ختمه.', fr: 'Ouvrez la visite d’un site pour obtenir son tampon.' },
    visited: { ar: 'تمت الزيارة', fr: 'Visité' },
  },
  visit: {
    map: { ar: 'خريطة المواقع', fr: 'Carte des sites' },
    mapHint: { ar: 'مواقع التاسيلي حول جانت', fr: 'Les sites du Tassili autour de Djanet' },
    protect: { ar: 'احمِ التراث', fr: 'Protégez le patrimoine' },
    offers: { ar: 'رحلات الوكالات', fr: 'Circuits des agences' },
    offersHint: { ar: 'باقات وكالات جانت المعتمدة', fr: 'Les offres des agences de Djanet' },
  },
  offers: {
    eyebrow: { ar: 'مع وكالة معتمدة', fr: 'Avec une agence agréée' },
    title: { ar: 'رحلات الوكالات', fr: 'Circuits des agences' },
    intro: {
      ar: 'باقات تعرضها وكالات سياحية. الحجز والدفع يكونان مباشرة مع الوكالة، و«روح التاسيلي» لا يأخذ أي عمولة.',
      fr: 'Des circuits proposés par des agences. La réservation et le paiement se font directement avec l’agence ; Rouh Tassili ne prend aucune commission.',
    },
    empty: { ar: 'لا توجد باقات معروضة حاليًا.', fr: 'Aucun circuit proposé pour le moment.' },
    days: { ar: 'أيام', fr: 'jours' },
    day: { ar: 'يوم', fr: 'jour' },
    dzd: { ar: 'دج للشخص', fr: 'DA / pers.' },
    onRequest: { ar: 'السعر عند الطلب', fr: 'Prix sur demande' },
    call: { ar: 'اتصال', fr: 'Appeler' },
    whatsapp: { ar: 'واتساب', fr: 'WhatsApp' },
    verified: { ar: 'وكالة موثّقة', fr: 'Agence vérifiée' },
  },
  map: {
    title: { ar: 'الخريطة', fr: 'La carte' },
    note: { ar: 'خريطة توضيحية · ليست بمقياس', fr: 'Carte illustrative · pas à l’échelle' },
    djanet: { ar: 'جانت', fr: 'Djanet' },
    open: { ar: 'عرض الموقع', fr: 'Voir le site' },
  },
  settings: {
    eyebrow: { ar: 'التطبيق', fr: 'L’application' },
    title: { ar: 'الإعدادات', fr: 'Réglages' },
    howto: { ar: 'شرح الاستخدام', fr: 'Mode d’emploi' },
    howtoHint: { ar: 'أعد عرض الشاشات التعريفية', fr: 'Revoir les écrans d’accueil' },
    resetStamps: { ar: 'مسح أختام الجواز', fr: 'Effacer les tampons' },
    resetConfirm: { ar: 'اضغط مرة أخرى للتأكيد', fr: 'Touchez encore pour confirmer' },
    resetDone: { ar: 'مُسحت الأختام', fr: 'Tampons effacés' },
    about: { ar: 'عن روح التاسيلي', fr: 'À propos de Rouh Tassili' },
    aboutText: {
      ar: 'تطبيق غير ربحي للتعريف بتاسيلي ناجر والمساهمة في حماية تراثها. المحتوى قيد المراجعة مع مرشدين ورواة من جانت.',
      fr: 'Application à but non lucratif pour faire connaître le Tassili n’Ajjer et aider à protéger son patrimoine. Le contenu est en cours de relecture avec des guides et des conteurs de Djanet.',
    },
    version: { ar: 'الإصدار', fr: 'Version' },
  },
  language: {
    eyebrow: { ar: 'Langue', fr: 'اللغة' },
    title: { ar: 'اختر لغتك', fr: 'Choisissez votre langue' },
    soon: { ar: 'قريبًا', fr: 'Bientôt' },
  },
  site: {
    back: { ar: 'رجوع', fr: 'Retour' },
    notFound: { ar: 'الموقع غير موجود', fr: 'Site introuvable' },
    enterTour: { ar: 'ادخل الجولة ⁦360°⁩', fr: 'Entrer dans la visite 360°' },
    audio: { ar: 'الدليل الصوتي', fr: 'Audioguide' },
    audioSoon: { ar: 'قريبًا، بعد تسجيل الرواة في جانت', fr: 'Bientôt, après l’enregistrement des conteurs de Djanet' },
    season: { ar: 'الموسم الأنسب', fr: 'Meilleure saison' },
    seasonValue: { ar: 'أكتوبر – أبريل', fr: 'Octobre – avril' },
    guide: { ar: 'مرشد معتمد', fr: 'Guide agréé' },
    guideValue: { ar: 'إلزامي', fr: 'Obligatoire' },
    duration: { ar: 'المدة من جانت', fr: 'Durée depuis Djanet' },
    difficulty: { ar: 'الصعوبة', fr: 'Difficulté' },
    protectText: {
      ar: 'لا تلمس الرسوم ولا ترشّ عليها الماء، لا تأخذ الحجارة، وابقَ على المسارات مع مرشدك.',
      fr: 'Ne touchez pas les peintures et n’y versez pas d’eau, ne prenez pas de pierres, et restez sur les sentiers avec votre guide.',
    },
  },
  tour: {
    tour360: { ar: 'جولة ⁦360°⁩', fr: 'Visite 360°' },
    close: { ar: 'إغلاق الجولة', fr: 'Fermer la visite' },
    closeInfo: { ar: 'إغلاق المعلومة', fr: 'Fermer' },
    failed: { ar: 'تعذّر فتح الجولة على هذا الجهاز.', fr: 'Impossible d’ouvrir la visite sur cet appareil.' },
    drag: { ar: 'اسحب للنظر حولك', fr: 'Glissez pour regarder autour' },
    next: { ar: 'التالي:', fr: 'Suivant :' },
    turnLeft: { ar: 'دوران لليسار', fr: 'Tourner à gauche' },
    turnRight: { ar: 'دوران لليمين', fr: 'Tourner à droite' },
    heading: { ar: 'الاتجاه', fr: 'Direction' },
    // Placement mode (development builds only): find yaw/pitch for new hotspots.
    place: { ar: 'تحديد المواضع', fr: 'Placer les points' },
    placeHint: { ar: 'اضغط على مكان في الصورة لتعرف موضعه.', fr: 'Touchez un endroit de l’image pour voir sa position.' },
    placeCopy: {
      ar: 'انسخ السطر إلى الملف ⁦sites.ts⁩، وستجده أيضًا في طرفية ⁦Expo⁩ على الحاسوب.',
      fr: 'Copiez la ligne dans sites.ts. Elle s’affiche aussi dans le terminal Expo de l’ordinateur.',
    },
  },
} satisfies Record<string, unknown>;

export type { L };
