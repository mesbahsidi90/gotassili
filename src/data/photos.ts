import type { L } from '@/i18n';

/**
 * Real photos of the Tassili and Djanet, all under free licenses from Wikimedia Commons.
 * Generated with their credits; each one is credited on the picture and in Settings > Photo credits.
 */
export type Photo = { src: number; file: string; author: string; license: string; page: string; caption: L };

export const PHOTOS = {
  hero: {
    src: require('@/assets/photos/hero.jpg'),
    file: "Tassili Sahara 74.jpg",
    author: "Septfontaine",
    license: "CC BY-SA 3.0",
    page: "https://commons.wikimedia.org/wiki/File:Tassili_Sahara_74.jpg",
    caption: { ar: "صخور ورمال هضبة التاسيلي", fr: "Rochers et sables du Tassili", en: 'Rocks and sands of the Tassili' },
  },
  sefar: {
    src: require('@/assets/photos/sefar.jpg'),
    file: "Grand dieu du Sefar 02.jpg",
    author: "IssamBarhoumi",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Grand_dieu_du_Sefar_02.jpg",
    caption: { ar: "صخور سفار", fr: "Les rochers de Séfar", en: 'The rocks of Sefar' },
  },
  jabbaren: {
    src: require('@/assets/photos/jabbaren.jpg'),
    file: "Algerien 5 0049.jpg",
    author: "Patrick Gruban",
    license: "CC BY-SA 2.0",
    page: "https://commons.wikimedia.org/wiki/File:Algerien_5_0049.jpg",
    caption: { ar: "رسوم الرعاة في جبارين", fr: "Peintures pastorales à Jabbaren", en: 'Herders’ paintings at Jabbaren' },
  },
  tin: {
    src: require('@/assets/photos/tin.jpg'),
    file: "Tassili - cows.jpg",
    author: "Patrick Gruban",
    license: "CC BY-SA 2.0",
    page: "https://commons.wikimedia.org/wiki/File:Tassili_-_cows.jpg",
    caption: { ar: "رسوم الأبقار في هضبة التاسيلي", fr: "Bovins peints sur le plateau du Tassili", en: 'Cattle painted on the Tassili plateau' },
  },
  vache: {
    src: require('@/assets/photos/vache.jpg'),
    file: "La vache qui pleure.jpg",
    author: "zobeidi mohammed khemisti",
    license: "CC BY-SA 3.0",
    page: "https://commons.wikimedia.org/wiki/File:La_vache_qui_pleure.jpg",
    caption: { ar: "نقش البقرة الباكية", fr: "La gravure de la Vache qui pleure", en: 'The engraving of the Weeping Cow' },
  },
  iherir: {
    src: require('@/assets/photos/iherir.jpg'),
    file: "Ihrir.jpg",
    author: "Yacine james",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Ihrir.jpg",
    caption: { ar: "قلتة إهرير", fr: "La guelta d’Iherir", en: 'The guelta of Iherir' },
  },
  admer: {
    src: require('@/assets/photos/admer.jpg'),
    file: "\" La Vache Qui Pleure\" Parc National du Tassili . Algérie..jpg",
    author: "Akli salah",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:%22_La_Vache_Qui_Pleure%22_Parc_National_du_Tassili_._Alg%C3%A9rie..jpg",
    caption: { ar: "صخور وسط رمال عرق أدمر", fr: "Rochers dans les sables de l’erg Admer", en: 'Rocks in the sands of Erg Admer' },
  },
  sebiba: {
    src: require('@/assets/photos/sebiba.jpg'),
    file: "Dance de sebiba.jpg",
    author: "Abderrahmane boudjenane",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Dance_de_sebiba.jpg",
    caption: { ar: "رقصة السبيبة", fr: "La danse de la Sebiba", en: 'The Sebiba dance' },
  },
  imzad: {
    src: require('@/assets/photos/imzad.jpg'),
    file: "Imzad (Toeareg Djanet Algerije ca. 2005) MiM 29-01-2019.jpg",
    author: "Paul Hermans",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Imzad_(Toeareg_Djanet_Algerije_ca._2005)_MiM_29-01-2019.jpg",
    caption: { ar: "إمزاد من جانت", fr: "Un imzad de Djanet", en: 'An imzad from Djanet' },
  },
  tea: {
    src: require('@/assets/photos/tea.jpg'),
    file: "Tea serving.jpg",
    author: "Garrondo",
    license: "CC BY-SA 3.0",
    page: "https://commons.wikimedia.org/wiki/File:Tea_serving.jpg",
    caption: { ar: "تقديم الشاي", fr: "Le service du thé", en: 'Serving tea' },
  },
  ksour: {
    src: require('@/assets/photos/ksour.jpg'),
    file: "Vue sur Ksar El Mihan.jpg",
    author: "Camille Gillet",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Vue_sur_Ksar_El_Mihan.jpg",
    caption: { ar: "قصر الميهان فوق النخيل", fr: "Ksar El Mihan au-dessus des palmiers", en: 'Ksar El Mihan above the palm trees' },
  },
  oasis: {
    src: require('@/assets/photos/oasis.jpg'),
    file: "Vue sur la vallée de l'oued Idjeriou et l'oasis à Djanet, wilaya d'Illizi, Algérie.jpg",
    author: "Mo.hocine",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Vue_sur_la_vall%C3%A9e_de_l%27oued_Idjeriou_et_l%27oasis_%C3%A0_Djanet,_wilaya_d%27Illizi,_Alg%C3%A9rie.jpg",
    caption: { ar: "وادي إجريو وواحة جانت", fr: "La vallée de l’oued Idjeriou et l’oasis", en: 'The Oued Idjeriou valley and the oasis' },
  },
  tamrit: {
    src: require('@/assets/photos/tamrit.jpg'),
    file: "Tarout-Cupressus dupreziana of Tassili n'Ajjer 02.jpg",
    author: "IssamBarhoumi",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:Tarout-Cupressus_dupreziana_of_Tassili_n%27Ajjer_02.jpg",
    caption: { ar: "سرو التاسيلي (تاروت)", fr: "Le cyprès du Tassili (tarout)", en: 'The Tassili cypress (tarout)' },
  },
  tadrart: {
    src: require('@/assets/photos/tadrart.jpg'),
    file: "El Berdj 1.jpg",
    author: "Camille Gillet",
    license: "CC BY-SA 4.0",
    page: "https://commons.wikimedia.org/wiki/File:El_Berdj_1.jpg",
    caption: { ar: "البرج في التادرارت الحمراء", fr: "El Berdj, Tadrart rouge", en: 'El Berdj, red Tadrart' },
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;
export const PHOTO_LIST: Photo[] = Object.values(PHOTOS);
