import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, TextInput, View, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Button, card, Icon, PageHeader, Row, Txt } from '@/components/kit';
import { useContent } from '@/content';
import { departureDates, seatsLeft } from '@/data/departures';
import { createSigned } from '@/data/firestore';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { liveAuth } from '@/live/auth';
import { rememberRequest } from '@/my-requests';
import { CONTACT_KEY as KEY } from '@/contact';
import { trackAgency } from '@/stats';
import { colors, fonts } from '@/theme';


/**
 * Booking request to one agency, optionally for one of its trips. Sent to Firestore
 * (requests/{id}) with the phone's anonymous sign-in; that agency, the admins and the sender read it.
 */
export default function Request() {
  const { agencyId, offerId, departureId } = useLocalSearchParams<{ agencyId: string; offerId?: string; departureId?: string }>();
  const { t, lang, text, rtl } = useI18n();
  const { agencies, offers, departures } = useContent();
  const agency = agencies.find((a) => a.id === agencyId);
  const offer = offers.find((o) => o.id === offerId);
  const [picked, setPicked] = useState(departureId ?? '');
  const departure = departures.find((d) => d.id === picked && d.offerId === offer?.id);
  const left = departure ? seatsLeft(departure) : 60;

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [people, setPeople] = useState(2);
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'edit' | 'sending' | 'sent' | 'failed'>('edit');

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as { name?: string; contact?: string };
        setName((n) => n || saved.name || '');
        setContact((c) => c || saved.contact || '');
      })
      .catch(() => {});
  }, []);

  if (!agency) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, padding: 22 }}>
        <BackButton />
      </SafeAreaView>
    );
  }

  const tripTitle = offer ? t(offer.title) : t(S.request.anyTrip);
  const ok = name.trim().length > 0 && contact.replace(/[^\d]/g, '').length >= 6;
  const wa = agency.whatsapp.replace(/[^\d]/g, '');

  const send = async () => {
    if (!ok || state === 'sending') return;
    setState('sending');
    try {
      const { uid, idToken } = await liveAuth();
      const data: Record<string, string | number> = {
        uid,
        agencyId: agency.id,
        offerTitle: tripTitle.slice(0, 120),
        name: name.trim().slice(0, 80),
        contact: contact.trim().slice(0, 40),
        people,
        lang,
        status: 'new',
      };
      if (offer) data.offerId = offer.id;
      if (departure) {
        data.departureId = departure.id;
        data.date = departureDates(departure, 'fr').slice(0, 60);
      } else if (date.trim()) data.date = date.trim().slice(0, 60);
      if (message.trim()) data.message = message.trim().slice(0, 1000);
      const id = await createSigned('requests', data, idToken);
      await rememberRequest({
        id,
        uid,
        agencyId: agency.id,
        offerId: offer?.id,
        offerTitle: tripTitle,
        departureId: departure?.id,
        date: typeof data.date === 'string' ? data.date : undefined,
        people,
        status: 'new',
        createdAt: new Date().toISOString(),
      });
      trackAgency(agency.id, 'r');
      AsyncStorage.setItem(KEY, JSON.stringify({ name: name.trim(), contact: contact.trim() })).catch(() => {});
      setState('sent');
    } catch {
      setState('failed');
    }
  };

  if (state === 'sent') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <View style={{ flex: 1, padding: 28, justifyContent: 'center', gap: 18 }}>
          <View style={{ alignSelf: 'center', width: 84, height: 84, borderRadius: 42, backgroundColor: colors.sandBtn, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check" size={44} color={colors.ink} strokeWidth={2.2} />
          </View>
          <Txt variant="title" style={{ textAlign: 'center' }}>
            {t(S.request.sentTitle)}
          </Txt>
          <Txt variant="body" style={{ textAlign: 'center' }}>
            {agency.name} · {tripTitle}
          </Txt>
          <Txt variant="small" color={colors.textSoft} style={{ textAlign: 'center', lineHeight: 22 }}>
            {t(S.request.sentText)}
          </Txt>
          {wa ? (
            <Button
              label={t(S.request.whatsappToo)}
              kind="sand"
              onPress={() => {
                trackAgency(agency.id, 'c');
                Linking.openURL(`https://wa.me/${wa}?text=${encodeURIComponent(`${t(S.request.whatsappText)}: ${tripTitle} · ${people} · ${name.trim()}`)}`).catch(() => {});
              }}
            />
          ) : null}
          <Button label={t(S.myRequests.follow)} kind="outline" onPress={() => router.replace('/requests')} />
          <Button label={t(S.request.done)} kind="outline" onPress={() => (router.canGoBack() ? router.back() : router.replace('/trips'))} />
        </View>
      </SafeAreaView>
    );
  }

  const input = (props: TextInputProps & { label: string; hint?: string }) => {
    const { label, hint, style, ...rest } = props;
    return (
      <View style={{ gap: 6 }}>
        <Txt variant="heading" style={{ fontSize: 15, lineHeight: 22 }}>
          {label}
        </Txt>
        <TextInput
          placeholderTextColor={colors.muted}
          accessibilityLabel={label}
          {...rest}
          style={[
            { borderWidth: 1, borderColor: colors.line, borderRadius: 6, backgroundColor: colors.surface, color: colors.text, fontFamily: fonts.body, fontSize: 16, paddingHorizontal: 14, paddingVertical: 12 },
            text,
            style,
          ]}
        />
        {hint ? <Txt variant="tiny">{hint}</Txt> : null}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 16, paddingBottom: 40 }}>
          <PageHeader eyebrow={t(S.request.eyebrow)} title={agency.name} />
          <View style={[card, { gap: 4 }]}>
            <Txt variant="heading">{tripTitle}</Txt>
            {offer ? (
              <Txt variant="tiny">
                {offer.days} {t(offer.days === 1 ? S.offers.day : S.offers.days)}
              </Txt>
            ) : null}
            {departure ? (
              <Row style={{ alignItems: 'center', gap: 8, marginTop: 6 }}>
                <Icon name="calendar" size={18} color={colors.ochre} />
                <Txt variant="small" color={colors.ochre} style={{ flex: 1, fontFamily: fonts.bodySemi }}>
                  {t(S.request.departure)}: {departureDates(departure, lang)}
                </Txt>
                <Pressable accessibilityRole="button" onPress={() => setPicked('')} hitSlop={8}>
                  <Txt variant="tiny" color={colors.muted} style={{ textDecorationLine: 'underline' }}>
                    {t(S.request.otherDate)}
                  </Txt>
                </Pressable>
              </Row>
            ) : null}
          </View>
          <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 22 }}>
            {t(S.request.intro)}
          </Txt>

          {input({ label: t(S.request.name), value: name, onChangeText: setName, autoComplete: 'name', textContentType: 'name', maxLength: 80 })}
          {input({
            label: t(S.request.contact),
            hint: t(S.request.contactHint),
            value: contact,
            onChangeText: setContact,
            keyboardType: 'phone-pad',
            autoComplete: 'tel',
            textContentType: 'telephoneNumber',
            maxLength: 40,
            style: { writingDirection: 'ltr', textAlign: rtl ? 'right' : 'left' },
          })}

          <View style={{ gap: 6 }}>
            <Txt variant="heading" style={{ fontSize: 15, lineHeight: 22 }}>
              {t(S.request.people)}
            </Txt>
            <Row style={{ gap: 14, alignItems: 'center' }}>
              <Stepper label="−" onPress={() => setPeople((n) => Math.max(1, n - 1))} />
              <Txt style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 38, minWidth: 40, textAlign: 'center', color: colors.text }}>{people}</Txt>
              <Stepper label="+" onPress={() => setPeople((n) => Math.min(Math.max(1, left), 60, n + 1))} />
            </Row>
          </View>

          {departure ? null : input({ label: t(S.request.date), placeholder: t(S.request.datePlaceholder), value: date, onChangeText: setDate, maxLength: 60 })}
          {input({
            label: t(S.request.message),
            placeholder: t(S.request.messagePlaceholder),
            value: message,
            onChangeText: setMessage,
            multiline: true,
            maxLength: 1000,
            style: { minHeight: 96, textAlignVertical: 'top' },
          })}

          <Txt variant="tiny" color={colors.muted}>
            {t(S.request.privacy)}
          </Txt>
          {state === 'failed' ? (
            <Txt variant="small" color={colors.ochre}>
              {t(S.request.failed)}
            </Txt>
          ) : null}
          <Button label={state === 'sending' ? t(S.request.sending) : t(S.request.send)} onPress={send} style={{ opacity: ok && state !== 'sending' ? 1 : 0.45 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Stepper({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label === '+' ? '+1' : '-1'}
      onPress={onPress}
      style={({ pressed }) => ({ width: 48, height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: colors.ochre, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
      <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 24, lineHeight: 30, color: colors.ochre }}>{label}</Txt>
    </Pressable>
  );
}
