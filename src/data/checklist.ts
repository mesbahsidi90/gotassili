import type { L } from '@/i18n';

/** What to bring to the Tassili (planner checklist). */
export const CHECKLIST: { id: string; title: L; hint?: L }[] = [
  { id: 'water', title: { ar: 'ماء كافٍ', fr: 'De l’eau en quantité', en: 'Plenty of water' }, hint: { ar: 'ثلاثة لترات على الأقل لكل يوم مشي', fr: 'Au moins trois litres par jour de marche', en: 'At least three litres per day of walking' } },
  { id: 'chech', title: { ar: 'شاش أو غطاء للرأس', fr: 'Un chèche ou un chapeau', en: 'A chèche or a hat' } },
  { id: 'shoes', title: { ar: 'حذاء مريح للمشي', fr: 'De bonnes chaussures de marche', en: 'Good walking shoes' }, hint: { ar: 'الصعود إلى الهضبة صخري', fr: 'La montée vers le plateau est rocailleuse', en: 'The climb to the plateau is rocky' } },
  { id: 'warm', title: { ar: 'لباس دافئ للّيل', fr: 'Des vêtements chauds pour la nuit', en: 'Warm clothes for the night' }, hint: { ar: 'ليالي الشتاء باردة جدًا', fr: 'Les nuits d’hiver sont très froides', en: 'Winter nights are very cold' } },
  { id: 'sun', title: { ar: 'نظارات شمسية وواقٍ من الشمس', fr: 'Lunettes de soleil et crème solaire', en: 'Sunglasses and sunscreen' } },
  { id: 'light', title: { ar: 'مصباح رأس', fr: 'Une lampe frontale', en: 'A head torch' } },
  { id: 'docs', title: { ar: 'جواز السفر أو بطاقة الهوية', fr: 'Passeport ou carte d’identité', en: 'Passport or ID card' }, hint: { ar: 'مع نسخة ورقية', fr: 'Avec une copie papier', en: 'With a paper copy' } },
  { id: 'cash', title: { ar: 'نقود كافية', fr: 'De l’argent liquide', en: 'Cash' }, hint: { ar: 'الصرّافات الآلية قليلة في جانت', fr: 'Les distributeurs sont rares à Djanet', en: 'Cash machines are rare in Djanet' } },
  { id: 'firstaid', title: { ar: 'أدوية شخصية وإسعافات أولية', fr: 'Médicaments personnels et trousse de secours', en: 'Personal medicines and a first-aid kit' } },
  { id: 'power', title: { ar: 'بطارية احتياطية للهاتف', fr: 'Une batterie externe', en: 'A power bank' } },
  { id: 'agency', title: { ar: 'تأكيد الحجز مع الوكالة والمرشد', fr: 'Réservation confirmée avec l’agence et le guide', en: 'Booking confirmed with the agency and the guide' } },
];
