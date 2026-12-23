import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Button, card, PageHeader, Pill, Row, Txt } from '@/components/kit';
import { useContent } from '@/content';
import { departureDates } from '@/data/departures';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { refreshRequests, savedRequests, type MyRequest } from '@/my-requests';
import { trackAgency } from '@/stats';
import { colors } from '@/theme';

const TONE = { new: 'ochre', contacted: 'green', done: 'green', cancelled: 'plain' } as const;

/** My requests: every booking request the visitor sent, and where it stands with the agency. */
export default function MyRequests() {
  const { t, start } = useI18n();
  const [list, setList] = useState<MyRequest[] | null>(null);
  const [uid, setUid] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await refreshRequests();
      setList(r.list);
      setUid(r.uid);
      setFailed(false);
    } catch {
      setList(await savedRequests());
      setFailed(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const pull = async () => {
    setBusy(true);
    await load();
    setBusy(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView
        refreshControl={<RefreshControl refreshing={busy} onRefresh={pull} tintColor={colors.ochre} />}
        contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 14, paddingBottom: 32 }}>
        <PageHeader eyebrow={t(S.myRequests.eyebrow)} title={t(S.myRequests.title)} />
        {failed ? (
          <View style={[{ gap: 8 }, start]}>
            <Txt variant="small" color={colors.ochre}>
              {t(S.myRequests.offline)}
            </Txt>
            <Button label={t(S.myRequests.retry)} icon="replay" kind="outline" onPress={pull} />
          </View>
        ) : null}
        {list === null ? (
          <Txt variant="small" color={colors.muted}>
            {t(S.myRequests.loading)}
          </Txt>
        ) : null}
        {list?.length === 0 && !failed ? (
          <View style={{ gap: 16, marginTop: 6 }}>
            <Txt variant="body" color={colors.muted}>
              {t(S.myRequests.empty)}
            </Txt>
            <Button label={t(S.myRequests.browse)} icon="camel" onPress={() => router.navigate('/trips')} />
          </View>
        ) : null}
        {list?.map((r) => (
          <RequestCard key={r.id} request={r} known={failed || r.uid === uid} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function RequestCard({ request: r, known }: { request: MyRequest; known: boolean }) {
  const { t, lang, start } = useI18n();
  const { agencies, offers, departures } = useContent();
  const agency = agencies.find((a) => a.id === r.agencyId);
  const offer = offers.find((o) => o.id === r.offerId);
  const departure = departures.find((d) => d.id === r.departureId);
  const title = offer ? t(offer.title) : r.offerTitle || t(S.request.anyTrip);
  const date = departure ? departureDates(departure, lang) : r.date;
  const wa = agency?.whatsapp?.replace(/[^\d]/g, '');
  const phone = agency?.phone?.replace(/[^\d+]/g, '');
  const status = S.myRequests.status[r.status] ?? S.myRequests.status.new;
  const sent = new Date(r.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-DZ-u-nu-latn' : lang, { day: 'numeric', month: 'long', year: 'numeric' });
  const open = (url: string) => {
    trackAgency(r.agencyId, 'c');
    Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={[card, { gap: 8 }, start]}>
      {known ? <Pill tone={TONE[r.status] ?? 'ochre'} label={t(status.label)} /> : null}
      <Txt variant="title">{title}</Txt>
      {agency ? (
        <Txt variant="small" color={colors.ochre}>
          {agency.name}
        </Txt>
      ) : null}
      <Txt variant="small" color={colors.textSoft}>
        {[date, `${t(S.request.people)}: ${r.people}`].filter(Boolean).join(' · ')}
      </Txt>
      <Txt variant="small" color={colors.muted}>
        {known ? t(status.hint) : t(S.myRequests.otherAccount)}
      </Txt>
      <Txt variant="tiny">
        {t(S.myRequests.sentOn)} {sent}
      </Txt>
      {wa || phone ? (
        <Row style={{ gap: 10, alignSelf: 'stretch', marginTop: 4 }}>
          {phone ? <Button label={t(S.offers.call)} kind="outline" style={{ flex: 1 }} onPress={() => open(`tel:${phone}`)} /> : null}
          {wa ? <Button label={t(S.offers.whatsapp)} style={{ flex: 1 }} onPress={() => open(`https://wa.me/${wa}?text=${encodeURIComponent(`${t(S.request.whatsappText)}: ${title} · ${r.people}`)}`)} /> : null}
        </Row>
      ) : null}
    </View>
  );
}
