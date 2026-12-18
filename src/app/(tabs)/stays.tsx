import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HubHeader, NextCard, Segments } from '@/components/hub';
import { Txt } from '@/components/kit';
import { StaySlide } from '@/components/slides';
import { useContent } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors } from '@/theme';

/** Where to stay: hotels, lodges and camps, filtered by kind. Booking is directly with the place. */
export default function Stays() {
  const { t } = useI18n();
  const { stays } = useContent();
  const kinds = [...new Set(stays.map((s) => s.kind))];
  const [kind, setKind] = useState<string>('all');
  const shown = kind === 'all' ? stays : stays.filter((s) => s.kind === kind);
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 20, gap: 16, paddingBottom: 32 }}>
        <HubHeader icon="tent" eyebrow={t(S.hub.stays.eyebrow)} title={t(S.hub.stays.title)} intro={t(S.hub.stays.intro)} />

        {kinds.length > 1 ? (
          <Segments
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

        <NextCard icon="camel" title={t(S.hub.next.trips2)} hint={t(S.hub.next.tripsHint)} to="/trips" />
      </ScrollView>
    </SafeAreaView>
  );
}
