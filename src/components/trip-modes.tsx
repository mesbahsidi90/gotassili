import { useState } from 'react';

import { Chips } from '@/components/hub';
import { Pill } from '@/components/kit';
import type { Offer } from '@/content';
import { TRIP_MODES, type TripMode } from '@/data/offer-types';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';

/** One pill per way the trip travels (4x4, on foot with camels). */
export function ModePills({ offer }: { offer: Offer }) {
  const { t } = useI18n();
  return (offer.modes ?? []).filter((m) => TRIP_MODES.includes(m)).map((m) => <Pill key={m} tone="plain" label={t(S.offers.modes[m])} />);
}

/**
 * Filter chips for a list of trips: all, by 4x4, or on foot with camels.
 * Shown only when some trip says how it travels; a trip with both shows under both.
 */
export function useModeFilter(offers: Offer[]) {
  const { t } = useI18n();
  const [mode, setMode] = useState<'all' | TripMode>('all');
  const present = TRIP_MODES.filter((m) => offers.some((o) => o.modes?.includes(m)));
  const active = mode !== 'all' && present.includes(mode) ? mode : 'all';
  const shown = active === 'all' ? offers : offers.filter((o) => o.modes?.includes(active));
  const filter =
    present.length > 0 ? (
      <Chips<'all' | TripMode>
        value={active}
        onChange={setMode}
        options={[{ id: 'all', label: t(S.offers.modes.all) }, ...present.map((m) => ({ id: m, label: t(S.offers.modes[m]) }))]}
      />
    ) : null;
  return { shown, filter };
}
