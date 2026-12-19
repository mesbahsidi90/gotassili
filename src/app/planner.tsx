import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Button, card, Icon, PageHeader, Row, SectionTitle, Txt } from '@/components/kit';
import { OfferCard } from '@/components/offer-card';
import { useContent } from '@/content';
import { CHECKLIST } from '@/data/checklist';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { track } from '@/stats';
import { colors, fonts } from '@/theme';
import { tourScenes } from '@/data/scenes';
import { cachedPano, syncPano } from '@/viewer/remote-panos';

type Plan = { sites: string[]; days: number; checked: string[] };
const KEY = 'rouh-tassili/planner/v1';
const MIN_DAYS = 1;
const MAX_DAYS = 14;

/**
 * Trip planner, kept on the phone: pick sites and a length, see matching agency packages,
 * download the chosen 360 tours for the plateau, and tick off what to bring.
 */
export default function Planner() {
  const { t, start } = useI18n();
  const { sites, offers } = useContent();
  const [plan, setPlan] = useState<Plan>({ sites: [], days: 4, checked: [] });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    track('planner');
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setPlan((p) => ({ ...p, ...JSON.parse(raw) })))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(plan)).catch(() => {});
  }, [plan, loaded]);

  const toggle = (key: 'sites' | 'checked', id: string) =>
    setPlan((p) => ({ ...p, [key]: p[key].includes(id) ? p[key].filter((x) => x !== id) : [...p[key], id] }));

  // packages that visit the most chosen sites, then the closest in length
  const matches = useMemo(() => {
    const scored = offers.map((o) => ({ o, hits: o.sites.filter((s) => plan.sites.includes(s)).length }));
    return scored
      .filter((x) => plan.sites.length === 0 || x.hits > 0)
      .sort((a, b) => b.hits - a.hits || Math.abs(a.o.days - plan.days) - Math.abs(b.o.days - plan.days))
      .slice(0, 3)
      .map((x) => x.o);
  }, [offers, plan.sites, plan.days]);

  const done = CHECKLIST.filter((c) => plan.checked.includes(c.id)).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 14, paddingBottom: 36 }}>
        <PageHeader eyebrow={t(S.planner.eyebrow)} title={t(S.planner.title)} />
        <Txt variant="body" style={{ marginTop: 6 }}>
          {t(S.planner.intro)}
        </Txt>

        <SectionTitle>{t(S.planner.step1)}</SectionTitle>
        <Row style={{ flexWrap: 'wrap', gap: 8 }}>
          {sites.map((s) => {
            const on = plan.sites.includes(s.id);
            return (
              <Pressable
                key={s.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                onPress={() => toggle('sites', s.id)}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.8 : 1,
                  borderWidth: 1.5,
                  borderColor: on ? colors.ochre : colors.line,
                  backgroundColor: on ? 'rgba(224,138,87,.16)' : 'transparent',
                  borderRadius: 6,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                })}>
                <Txt variant="heading" color={on ? colors.ochre : colors.textSoft} style={{ fontSize: 14 }}>
                  {t(s.name)}
                </Txt>
              </Pressable>
            );
          })}
        </Row>

        <SectionTitle>{t(S.planner.step2)}</SectionTitle>
        <Row style={[card, { alignItems: 'center', justifyContent: 'space-between' }]}>
          <Stepper label="−" disabled={plan.days <= MIN_DAYS} onPress={() => setPlan((p) => ({ ...p, days: Math.max(MIN_DAYS, p.days - 1) }))} a11y={t(S.planner.fewer)} />
          <View style={{ alignItems: 'center' }}>
            <Txt style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 46, color: colors.text }}>{plan.days}</Txt>
            <Txt variant="small">{t(plan.days === 1 ? S.offers.day : S.offers.days)}</Txt>
          </View>
          <Stepper label="+" disabled={plan.days >= MAX_DAYS} onPress={() => setPlan((p) => ({ ...p, days: Math.min(MAX_DAYS, p.days + 1) }))} a11y={t(S.planner.more)} />
        </Row>

        <SectionTitle>{t(S.planner.step3)}</SectionTitle>
        {matches.length === 0 ? (
          <Txt variant="small">{t(offers.length ? S.planner.noMatch : S.offers.empty)}</Txt>
        ) : (
          matches.map((o) => <OfferCard key={o.id} offer={o} />)
        )}
        {offers.length > matches.length && <Button kind="outline" label={t(S.planner.allOffers)} onPress={() => router.push('/offers')} />}

        {Platform.OS !== 'web' && <OfflineTours ids={plan.sites.length ? plan.sites : sites.map((s) => s.id)} />}

        <Row style={{ justifyContent: 'space-between', alignItems: 'baseline', marginTop: 8 }}>
          <Txt variant="title">{t(S.planner.step4)}</Txt>
          <Txt variant="heading" color={colors.ochre}>
            {done} / {CHECKLIST.length}
          </Txt>
        </Row>
        <View style={[card, { paddingVertical: 4 }]}>
          {CHECKLIST.map((c, i) => {
            const on = plan.checked.includes(c.id);
            return (
              <Pressable key={c.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggle('checked', c.id)}>
                <Row style={{ gap: 12, alignItems: 'center', paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: colors.line }}>
                  <View style={{ width: 24, height: 24, borderRadius: 4, borderWidth: 1.5, borderColor: on ? colors.ochre : colors.muted, backgroundColor: on ? colors.ochre : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    {on ? <Icon name="check" size={16} color={colors.ink} strokeWidth={2.4} /> : null}
                  </View>
                  <View style={[{ flex: 1 }, start]}>
                    <Txt variant="heading" color={on ? colors.muted : colors.text} style={{ fontSize: 15, textDecorationLine: on ? 'line-through' : 'none' }}>
                      {t(c.title)}
                    </Txt>
                    {c.hint ? <Txt variant="small">{t(c.hint)}</Txt> : null}
                  </View>
                </Row>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stepper({ label, onPress, disabled, a11y }: { label: string; onPress: () => void; disabled: boolean; a11y: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: colors.sandBtn, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : pressed ? 0.7 : 1 })}>
      <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 24, lineHeight: 30, color: colors.sandBtn }}>{label}</Txt>
    </Pressable>
  );
}

/** Downloads the 360 photos of the chosen sites now, while there is network. */
function OfflineTours({ ids: siteIds }: { ids: string[] }) {
  const { t, start } = useI18n();
  const { sites } = useContent();
  // every scene of the chosen sites, not only their first photo
  const ids = sites.filter((s) => siteIds.includes(s.id)).flatMap((s) => tourScenes(s).map((sc) => sc.id));
  const [fetched, setFetched] = useState<Set<string>>(() => new Set());
  const [busy, setBusy] = useState<{ n: number; of: number } | null>(null);
  const [failed, setFailed] = useState(false);
  // on the phone already, or downloaded just now
  const ready = new Set(ids.filter((id) => fetched.has(id) || cachedPano(id)));

  const missing = ids.filter((id) => !ready.has(id));
  const download = async () => {
    track('download');
    setFailed(false);
    let n = 0;
    for (const id of missing) {
      setBusy({ n: n + 1, of: missing.length });
      const uri = await syncPano(id).catch(() => null);
      if (uri) setFetched((r) => new Set(r).add(id));
      else setFailed(true);
      n++;
    }
    setBusy(null);
  };

  return (
    <View style={[card, { gap: 10, marginTop: 8, borderWidth: 1, borderColor: colors.line }, start]}>
      <Row style={{ gap: 10, alignItems: 'center' }}>
        <Icon name="offline" size={24} color={colors.ochre} />
        <Txt variant="title" style={{ flex: 1 }}>
          {t(S.planner.offlineTitle)}
        </Txt>
      </Row>
      <Txt variant="small" color={colors.textSoft}>
        {t(S.planner.offlineHint)}
      </Txt>
      <Txt variant="small">
        {sites
          .filter((s) => siteIds.includes(s.id))
          .map((s) => `${tourScenes(s).every((sc) => ready.has(sc.id)) ? '✓' : '○'} ${t(s.name)}`)
          .join('   ')}
      </Txt>
      {busy ? (
        <Row style={{ gap: 10, alignItems: 'center' }}>
          <ActivityIndicator color={colors.ochre} />
          <Txt variant="small">
            {t(S.planner.downloading)} {busy.n} / {busy.of}
          </Txt>
        </Row>
      ) : missing.length === 0 ? (
        <Txt variant="heading" color={colors.green}>
          {t(S.planner.offlineReady)}
        </Txt>
      ) : (
        <Button label={`${t(S.planner.download)} (${missing.length})`} icon="offline" onPress={download} />
      )}
      {failed && !busy ? (
        <Txt variant="small" color={colors.ochre}>
          {t(S.planner.downloadFailed)}
        </Txt>
      ) : null}
    </View>
  );
}
