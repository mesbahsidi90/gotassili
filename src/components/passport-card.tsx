import * as WebBrowser from 'expo-web-browser';
import { Platform, View } from 'react-native';

import { Button, Row, Txt } from '@/components/kit';
import { useContent } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { usePassport } from '@/passport';
import { colors, fonts } from '@/theme';

/** Makes a picture of the stamps to share (hosting/card.html). A web page, as the app itself has no module to share pictures. */
const CARD = 'https://gotassili.com/card.html';

/** The Tassili passport: one stamp for each site whose tour was opened. */
export function PassportCard() {
  const { t, lang } = useI18n();
  const { stamps } = usePassport();
  const { sites } = useContent();
  const got = sites.filter((s) => stamps[s.id]).sort((a, b) => stamps[b.id].localeCompare(stamps[a.id])); // the latest first
  const count = got.length;
  const share = () => {
    const url = `${CARD}#l=${lang}&got=${got.map((s) => s.id).join(',')}&all=${sites.map((s) => s.id).join(',')}`;
    if (Platform.OS === 'web') window.open(url, '_blank');
    else WebBrowser.openBrowserAsync(url).catch(() => {});
  };
  return (
    <View style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 18, gap: 12 }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Txt variant="title">{t(S.experiences.passport)}</Txt>
        <Txt variant="heading" color={colors.ochre}>
          {count} / {sites.length}
        </Txt>
      </Row>
      <Txt variant="small">{t(S.experiences.passportHint)}</Txt>
      <Row style={{ flexWrap: 'wrap', rowGap: 14 }}>
        {sites.map((s) => {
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
      {count > 0 ? <Button label={t(S.experiences.share)} icon="share" kind="outline" onPress={share} style={{ marginTop: 6 }} /> : null}
    </View>
  );
}
