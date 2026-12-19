import type { Offer } from '@/data/offer-types';

/**
 * Trips written from an agency's own program (PDF), ready to import from the dashboard
 * (Trips ← "Import ready trips"). They are saved hidden; an admin shows them in the app.
 * In development the app also lists them until they are in Firestore, to see the page.
 */
export const SEED_OFFERS: Offer[] = [
  {
    id: 'toursset-tadrart-5d-2027',
    // Toursset – تورست, Djanet
    agencyId: 'fr647SAfA97dDHwyGVJ1',
    order: 1,
    days: 5,
    priceDzd: null,
    sites: ['vache'],
    cover: 'tadrart',
    title: {
      ar: 'خمسة أيام في التادرارت الحمراء',
      fr: 'Cinq jours dans la Tadrart rouge',
      en: 'Five days in the red Tadrart',
    },
    description: {
      ar: 'رحلة بسيارات 4×4 وتخييم أربع ليالٍ في جنوب جانت: وديان الرسوم والنقوش الصخرية، وأقواس الحجر، وكثبان حمراء يتغيّر لونها مع الغروب. مع مرشد طارقي وطبّاخ يرافقانك طوال الرحلة.',
      fr: 'Un circuit en 4×4 avec quatre nuits de bivouac au sud de Djanet : vallées de peintures et de gravures rupestres, arches de pierre et dunes rouges qui changent de couleur au coucher du soleil. Un guide touareg et un cuisinier vous accompagnent tout le long.',
      en: 'A 4×4 journey with four nights of camping south of Djanet: valleys of rock paintings and engravings, stone arches and red dunes that change colour at sunset. A Tuareg guide and a cook are with you all the way.',
    },
    season: { ar: 'يناير – فبراير 2027', fr: 'Janvier – février 2027', en: 'January – February 2027' },
    dates: {
      ar: 'الوصول إلى جانت في يناير 2027، والعودة إلى المطار في فبراير 2027. التاريخ الدقيق بالاتفاق مع الوكالة.',
      fr: 'Arrivée à Djanet en janvier 2027, retour à l’aéroport en février 2027. Date exacte à convenir avec l’agence.',
      en: 'Arrival in Djanet in January 2027, back to the airport in February 2027. Exact date agreed with the agency.',
    },
    stops: [
      { ar: 'أمايس', fr: 'Amais', en: 'Amais' },
      { ar: 'البرج – مركاوندي', fr: 'El Berdj – Marcaoundi', en: 'El Berdj – Marcaoundi' },
      { ar: 'كثبان مول ناغا', fr: 'Dunes de Moul N’Aga', en: 'Moul N’Aga dunes' },
      { ar: 'وان زاوة', fr: 'Ouan Zaoua', en: 'Ouan Zaoua' },
      { ar: 'قوس الكاتدرائية', fr: 'L’arche de la Cathédrale', en: 'The Cathedral Arch' },
      { ar: 'بوهديان', fr: 'Bouhdiane', en: 'Bouhdiane' },
      { ar: 'تين مرزوقة', fr: 'Tin Merzouga', en: 'Tin Merzouga' },
      { ar: 'السيرك', fr: 'Le Cirque', en: 'The Circus' },
      { ar: 'وان زواتن', fr: 'Ouan Zouaten', en: 'Ouan Zouaten' },
      { ar: 'وان أهر', fr: 'Ouan Aher', en: 'Ouan Aher' },
      { ar: 'إن تحاك', fr: 'In Tehak', en: 'In Tehak' },
      { ar: 'عين توبورك', fr: 'Aïn Toubourek', en: 'Ain Toubourek' },
      { ar: 'إن جارن', fr: 'In Djaren', en: 'In Djaren' },
      { ar: 'أجلتي', fr: 'Adjalti', en: 'Adjalti' },
      { ar: 'صخرة الفيل', fr: 'Le rocher de l’Éléphant', en: 'The Elephant rock' },
      { ar: 'البقرة الباكية', fr: 'La Vache qui pleure', en: 'The Weeping Cow' },
    ],
    program: [
      {
        title: { ar: 'جانت ← التادرارت', fr: 'Djanet → la Tadrart', en: 'Djanet → the Tadrart' },
        text: {
          ar: 'استقبال في مطار جانت ونقل إلى الفندق لبقية الليل. بعد الفطور ننطلق نحو التادرارت، ونتغدّى في أمايس، ثم نواصل إلى البرج – مركاوندي للعشاء والمبيت.',
          fr: 'Accueil à l’aéroport de Djanet et transfert à l’hôtel pour le reste de la nuit. Après le petit-déjeuner, départ vers la Tadrart, déjeuner à Amais, puis route vers El Berdj – Marcaoundi pour le dîner et le bivouac.',
          en: 'Welcome at Djanet airport and transfer to the hotel for the rest of the night. After breakfast we set off for the Tadrart, have lunch at Amais, then drive on to El Berdj – Marcaoundi for dinner and camp.',
        },
        night: { ar: 'تخييم · الليلة 1', fr: 'Bivouac · nuit 1', en: 'Camp · night 1' },
      },
      {
        title: { ar: 'وادي البرج وكثبان مول ناغا', fr: 'La vallée d’El Berdj et les dunes de Moul N’Aga', en: 'El Berdj valley and the Moul N’Aga dunes' },
        text: {
          ar: 'نمرّ بمواقع ثقافية تزيّنها النقوش والرسوم الصخرية على طول وادي البرج، ثم نعبر كثبان مول ناغا المهيبة، وننصب المخيم في قلب كثبان وان زاوة.',
          fr: 'Nous passons par des sites culturels ornés de gravures et de peintures le long de la vallée d’El Berdj, traversons les dunes majestueuses de Moul N’Aga et installons le camp au cœur des dunes de Ouan Zaoua.',
          en: 'We pass cultural sites adorned with rock engravings and paintings along the El Berdj valley, cross the majestic Moul N’Aga dunes and set up camp in the heart of the Ouan Zaoua dunes.',
        },
        night: { ar: 'تخييم · الليلة 2', fr: 'Bivouac · nuit 2', en: 'Camp · night 2' },
      },
      {
        title: { ar: 'قوس الكاتدرائية وغروب تين مرزوقة', fr: 'L’arche de la Cathédrale et le coucher de soleil à Tin Merzouga', en: 'The Cathedral Arch and sunset at Tin Merzouga' },
        text: {
          ar: 'نتجه إلى قوس الكاتدرائية ونستكشف رسوم بوهديان ونقوشها، ونتغدّى هناك. بعد الظهر نصعد إلى تين مرزوقة لنشاهد غروبًا يمتزج بألوان الرمال.',
          fr: 'Direction l’arche de la Cathédrale et les peintures et gravures de Bouhdiane, où nous déjeunons. L’après-midi, Tin Merzouga pour un coucher de soleil qui se fond dans les couleurs du sable.',
          en: 'We head to the Cathedral Arch and explore the paintings and engravings of Bouhdiane, with lunch there. In the afternoon, Tin Merzouga for a sunset that blends with the colours of the sand.',
        },
        night: { ar: 'تخييم · الليلة 3', fr: 'Bivouac · nuit 3', en: 'Camp · night 3' },
      },
      {
        title: { ar: 'السيرك ووان زواتن ووان أهر', fr: 'Le Cirque, Ouan Zouaten et Ouan Aher', en: 'The Circus, Ouan Zouaten and Ouan Aher' },
        text: {
          ar: 'صباحًا موقع «السيرك»، ثم وان زواتن للغداء واكتشاف رسومها الصخرية ومناظرها. بعد الظهر نواصل إلى وان أهر لمزيد من الرسوم والمناظر، ونخيّم هناك.',
          fr: 'Le matin, le site du « Cirque », puis Ouan Zouaten pour le déjeuner, ses peintures rupestres et ses paysages. L’après-midi, Ouan Aher pour d’autres peintures et panoramas, et le bivouac sur place.',
          en: 'In the morning the site called the Circus, then Ouan Zouaten for lunch, its rock paintings and landscapes. In the afternoon on to Ouan Aher for more paintings and views, and camp there.',
        },
        night: { ar: 'تخييم في وان أهر · الليلة 4', fr: 'Bivouac à Ouan Aher · nuit 4', en: 'Camp at Ouan Aher · night 4' },
      },
      {
        title: { ar: 'العودة عبر صخرة الفيل والبقرة الباكية', fr: 'Retour par l’Éléphant et la Vache qui pleure', en: 'Back via the Elephant and the Weeping Cow' },
        text: {
          ar: 'طريق العودة إلى جانت مرورًا بإن تحاك وعين توبورك وإن جارن وأجلتي، واستراحة غداء في أمايس. ثم صخرة الفيل ونقش «البقرة الباكية» الشهير، والعشاء في فندق جانت قبل السفر إلى الجزائر العاصمة.',
          fr: 'Retour vers Djanet par In Tehak, Aïn Toubourek, In Djaren et Adjalti, pause déjeuner à Amais. Puis le rocher de l’Éléphant et la célèbre gravure de la « Vache qui pleure », dîner à l’hôtel à Djanet et départ pour Alger.',
          en: 'The road back to Djanet passes In Tehak, Ain Toubourek, In Djaren and Adjalti, with a lunch break at Amais. Then the Elephant rock and the famous “Weeping Cow” engraving, dinner at the hotel in Djanet and departure for Algiers.',
        },
        night: { ar: 'السفر إلى الجزائر العاصمة', fr: 'Départ pour Alger', en: 'Departure for Algiers' },
      },
    ],
    currency: 'EUR',
    priceTiers: [{ people: 4, perPerson: 600 }],
    includes: [
      { ar: 'الاستقبال في المطار', fr: 'Accueil à l’aéroport', en: 'Airport pick-up' },
      { ar: 'سيارة 4×4 مع سائق طوال الرحلة', fr: 'Un 4×4 avec chauffeur pendant tout le circuit', en: 'A 4×4 with driver for the whole trip' },
      { ar: 'ليلتان في غرفة مزدوجة بفندق La Grotte des Ambassadeurs عند الوصول', fr: 'Deux nuits en chambre twin à l’hôtel La Grotte des Ambassadeurs à l’arrivée', en: 'Two nights in a twin room at La Grotte des Ambassadeurs hotel on arrival' },
      { ar: 'طبّاخ وإقامة كاملة: فطور وغداء ووجبة خفيفة وعشاء', fr: 'Un cuisinier, pension complète : petit-déjeuner, déjeuner, collation et dîner', en: 'A cook and full board: breakfast, lunch, snack and dinner' },
      { ar: 'معدات التخييم: خيام وفرش وأغطية', fr: 'Matériel de bivouac : tentes, matelas et couvertures', en: 'Camping gear: tents, mattresses and blankets' },
      { ar: 'مرشد طارقي يتحدث الإنجليزية', fr: 'Un guide touareg anglophone', en: 'An English-speaking Tuareg guide' },
      { ar: 'رسوم دخول حظيرة الطاسيلي ناجر', fr: 'Les droits d’entrée du parc du Tassili n’Ajjer', en: 'Tassili n’Ajjer park entry fees' },
      { ar: 'المساعدة في التأشيرة عند الوصول', fr: 'L’aide pour le visa à l’arrivée', en: 'Visa-on-arrival assistance' },
    ],
    excludes: [
      { ar: 'الطيران الدولي إلى الجزائر والرحلة الداخلية', fr: 'Le vol international vers l’Algérie et le vol intérieur', en: 'International and domestic flights' },
      { ar: 'تأمين الإلغاء', fr: 'L’assurance annulation', en: 'Cancellation insurance' },
      { ar: 'رسوم التأشيرة', fr: 'Les frais de visa', en: 'Visa fees' },
      { ar: 'الفندق والأكل في الشمال', fr: 'L’hôtel et les repas dans le nord', en: 'Hotel and meals in the north' },
      { ar: 'المصاريف الشخصية والإضافات', fr: 'Les extras et dépenses personnelles', en: 'Extras and personal expenses' },
      { ar: 'الإكراميات للفريق', fr: 'Les pourboires pour l’équipe', en: 'Tips for the crew' },
    ],
    bring: [
      { ar: 'طارد الحشرات', fr: 'Anti-moustiques', en: 'Insect repellent' },
      { ar: 'مناديل مبللة', fr: 'Lingettes', en: 'Wet wipes' },
      { ar: 'مناديل قابلة للتحلل', fr: 'Lingettes biodégradables', en: 'Biodegradable wipes' },
      { ar: 'ورق حمام', fr: 'Papier toilette', en: 'Toilet paper' },
      { ar: 'قطرة للعين من الرمل', fr: 'Collyre contre le sable', en: 'Eye drops for sand' },
      { ar: 'واقي شمس', fr: 'Crème solaire', en: 'Sunscreen' },
      { ar: 'مرطب شفاه بواقي شمس', fr: 'Stick à lèvres solaire', en: 'Lip balm with SPF' },
      { ar: 'وشاح كبير للنساء (لزيارة العائلات أو المسجد)', fr: 'Grand foulard pour les femmes (familles, mosquée)', en: 'Large scarf for women (families, mosque)' },
      { ar: 'منديل رأس صغير', fr: 'Petit bandana', en: 'Small bandana' },
      { ar: 'منشفة ميكروفايبر', fr: 'Serviette microfibre', en: 'Microfibre towel' },
      { ar: 'قبعة', fr: 'Chapeau', en: 'Hat' },
      { ar: 'مصباح رأس مع بطاريات', fr: 'Lampe frontale et piles', en: 'Head torch and batteries' },
      { ar: 'صندل', fr: 'Sandales', en: 'Sandals' },
      { ar: 'حذاء مشي للصخور', fr: 'Chaussures de marche', en: 'Walking shoes' },
      { ar: 'سترة دافئة لليل', fr: 'Doudoune pour la nuit', en: 'Warm jacket for the night' },
    ],
    payment: {
      ar: '30٪ من المبلغ مقدّمًا بتحويل إلكتروني لتأكيد الرحلة وشراء تذاكر الطيران الداخلي، والباقي نقدًا عند الوصول إلى جانت.',
      fr: '30 % d’acompte par virement pour confirmer le voyage et acheter les billets intérieurs ; le solde en espèces à l’arrivée à Djanet.',
      en: '30% in advance by bank transfer to confirm the trip and buy the domestic flights; the balance in cash on arrival in Djanet.',
    },
  },
];
