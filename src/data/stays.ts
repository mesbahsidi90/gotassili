import type { L } from '@/i18n';

/**
 * Where to stay in Djanet. Edited in the admin dashboard (hotels collection); this short
 * list, taken from travel guides, is shown until the dashboard holds any. Visitors are told
 * to check with the place before booking.
 */
export type StayKind = 'hotel' | 'lodge' | 'camp' | 'hostel';

export type Stay = {
  id: string;
  name: string;
  kind: StayKind;
  area: L;
  description: L;
  phone: string;
  whatsapp: string;
  website: string;
  order: number;
};

const empty = { phone: '', whatsapp: '', website: '' };

export const STAYS: Stay[] = [
  {
    id: 'tenere',
    name: 'Hôtel Ténéré',
    kind: 'hotel',
    area: { ar: 'على مرتفعات جانت', fr: 'Sur les hauteurs de Djanet', en: 'On the heights of Djanet' },
    description: { ar: 'فندق بأسعار معتدلة.', fr: 'Hôtel à prix modéré.', en: 'Moderately priced hotel.' },
    ...empty,
    order: 1,
  },
  {
    id: 'grotte',
    name: 'La Grotte des Ambassadeurs',
    kind: 'hotel',
    area: { ar: 'حي إفري', fr: 'Quartier Ifri', en: 'Ifri district' },
    description: { ar: 'فندق بأسعار معتدلة.', fr: 'Hôtel à prix modéré.', en: 'Moderately priced hotel.' },
    ...empty,
    order: 2,
  },
  {
    id: 'timbeur',
    name: 'Lodge Timbeur',
    kind: 'lodge',
    area: { ar: 'إفوتن، على بعد كيلومترات من الوسط', fr: 'Ifoten, à quelques km du centre', en: 'Ifoten, a few km from the centre' },
    description: { ar: 'إقامة هادئة خارج المدينة.', fr: 'Un séjour au calme, hors de la ville.', en: 'A quiet stay outside town.' },
    ...empty,
    order: 3,
  },
  {
    id: 'tenere-village',
    name: 'Ténéré Village',
    kind: 'lodge',
    area: { ar: 'إفري، خارج الوسط', fr: 'Ifri, hors du centre', en: 'Ifri, outside the centre' },
    description: { ar: 'شاليهات للإيجار.', fr: 'Chalets à louer.', en: 'Chalets to rent.' },
    ...empty,
    order: 4,
  },
  {
    id: 'zeriba',
    name: 'Camping Zeriba',
    kind: 'camp',
    area: { ar: 'وسط جانت، خلف السوق', fr: 'Centre de Djanet, derrière le marché', en: 'Centre of Djanet, behind the market' },
    description: { ar: 'مخيم بأكواخ «الزريبة» على طريقة الرحّل.', fr: 'Camping aux huttes « zeriba » à la manière des nomades.', en: 'Camping in “zeriba” huts, the nomad way.' },
    ...empty,
    order: 5,
  },
];
