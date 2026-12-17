import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { card, PageHeader, Pill, Row, SectionTitle, Txt } from '@/components/kit';
import { SiteCard } from '@/components/site-card';
import { useSites } from '@/content';
import { CULTURE, INTRO } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { usePassport } from '@/passport';
import { colors, fonts } from '@/theme';

/** Experiences: the story of the Tassili, its sites, its living culture and the passport. */
export default function Experiences() {
  const { t } = useI18n();
  const { stamps } = usePassport();
  const SITES = useSites();
  const count = SITES.filter((s) => stamps[s.id]).length;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 28, gap: 18, paddingBottom: 32 }}>
        <PageHeader eyebrow={t(INTRO.eyebrow)} title={t(INTRO.title)} />
        <View style={{ gap: 14, marginTop: 6 }}>
          {INTRO.paragraphs.map((p) => (
            <Txt key={p.ar} variant="body">
              {t(p)}
            </Txt>
          ))}
        </View>

        <SectionTitle>{t(S.experiences.sites)}</SectionTitle>
        <View style={{ gap: 12 }}>
          {SITES.map((s) => (
            <SiteCard key={s.id} site={s} />
          ))}
        </View>

        <SectionTitle>{t(S.experiences.culture)}</SectionTitle>
        {CULTURE.map((c) => (
          <View key={c.title.ar} style={[card, { gap: 6 }]}>
            <Row style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <Txt variant="heading">{t(c.title)}</Txt>
              {c.unesco ? <Pill label={t(S.experiences.unesco)} /> : null}
            </Row>
            <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 23 }}>
              {t(c.text)}
            </Txt>
          </View>
        ))}

        <View style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 6, padding: 18, gap: 12, marginTop: 8 }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <Txt variant="title">{t(S.experiences.passport)}</Txt>
            <Txt variant="heading" color={colors.ochre}>
              {count} / {SITES.length}
            </Txt>
          </Row>
          <Txt variant="small">{t(S.experiences.passportHint)}</Txt>
          <Row style={{ flexWrap: 'wrap', rowGap: 14 }}>
            {SITES.map((s) => {
              const got = !!stamps[s.id];
              return (
                <View key={s.id} style={{ width: '33.33%', alignItems: 'center', gap: 6 }}>
                  <View
                    accessibilityLabel={t(s.name)}
                    style={{ width: 64, height: 64, borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: got ? colors.ochre : colors.line, backgroundColor: got ? 'rgba(224,138,87,.16)' : 'transparent', alignItems: 'center', justifyContent: 'center', padding: 4 }}>
                    <Txt color={got ? colors.ochre : colors.muted} style={{ fontFamily: fonts.display, fontSize: got ? 12 : 18, lineHeight: got ? 16 : 24, textAlign: 'center' }}>
                      {got ? t(s.name) : '?'}
                    </Txt>
                  </View>
                  <Txt variant="tiny" style={{ textAlign: 'center' }}>
                    {t(s.name)}
                  </Txt>
                </View>
              );
            })}
          </Row>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
