import type { L } from '@/i18n';

/** What to bring to the Tassili (planner checklist). */
export const CHECKLIST: { id: string; title: L; hint?: L }[] = [
  { id: 'water', title: { ar: 'ماء كافٍ', fr: 'De l’eau en quantité' }, hint: { ar: 'ثلاثة لترات على الأقل لكل يوم مشي', fr: 'Au moins trois litres par jour de marche' } },
  { id: 'chech', title: { ar: 'شاش أو غطاء للرأس', fr: 'Un chèche ou un chapeau' } },
  { id: 'shoes', title: { ar: 'حذاء مريح للمشي', fr: 'De bonnes chaussures de marche' }, hint: { ar: 'الصعود إلى الهضبة صخري', fr: 'La montée vers le plateau est rocailleuse' } },
  { id: 'warm', title: { ar: 'لباس دافئ للّيل', fr: 'Des vêtements chauds pour la nuit' }, hint: { ar: 'ليالي الشتاء باردة جدًا', fr: 'Les nuits d’hiver sont très froides' } },
  { id: 'sun', title: { ar: 'نظارات شمسية وواقٍ من الشمس', fr: 'Lunettes de soleil et crème solaire' } },
  { id: 'light', title: { ar: 'مصباح رأس', fr: 'Une lampe frontale' } },
  { id: 'docs', title: { ar: 'جواز السفر أو بطاقة الهوية', fr: 'Passeport ou carte d’identité' }, hint: { ar: 'مع نسخة ورقية', fr: 'Avec une copie papier' } },
  { id: 'cash', title: { ar: 'نقود كافية', fr: 'De l’argent liquide' }, hint: { ar: 'الصرّافات الآلية قليلة في جانت', fr: 'Les distributeurs sont rares à Djanet' } },
  { id: 'firstaid', title: { ar: 'أدوية شخصية وإسعافات أولية', fr: 'Médicaments personnels et trousse de secours' } },
  { id: 'power', title: { ar: 'بطارية احتياطية للهاتف', fr: 'Une batterie externe' } },
  { id: 'agency', title: { ar: 'تأكيد الحجز مع الوكالة والمرشد', fr: 'Réservation confirmée avec l’agence et le guide' } },
];
