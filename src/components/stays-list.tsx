import { useState } from 'react';
import { View } from 'react-native';

import { Chips } from '@/components/hub';
import { Txt } from '@/components/kit';
import { StaySlide } from '@/components/slides';
import { useContent } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';

/** Hotels, lodges and camps, filtered by kind. Booking is directly with the place. */
export function StaysList() {
  const { t } = useI18n();
  const { stays } = useContent();
  const kinds = [...new Set(stays.map((s) => s.kind))];
  const [kind, setKind] = useState<string>('all');
  const shown = kind === 'all' ? stays : stays.filter((s) => s.kind === kind);
  return (
    <View style={{ gap: 16 }}>
      {kinds.length > 1 ? (
        <Chips
          value={kind}
          onChange={setKind}
          options={[{ id: 'all', label: t(S.hub.stays.all) }, ...kinds.map((k) => ({ id: k as string, label: t(S.stays[k] ?? S.stays.hotel) }))]}
        />
      ) : null}
      <View style={{ gap: 12 }}>
        {shown.map((h) => (
          <StaySlide key={h.id} stay={h} />
        ))}
      </View>
      <Txt variant="tiny">{t(S.stays.check)}</Txt>
    </View>
  );
}
