import { View } from 'react-native';

import { card, Icon, Pill, Row, Txt } from '@/components/kit';
import type { News } from '@/content';
import { S } from '@/data/strings';
import { useI18n, type Lang } from '@/i18n';
import { colors } from '@/theme';

/** "12 févr. 2027" / "12 فبراير 2027", or a range when the event lasts several days. */
export function formatDates(lang: Lang, date: string, endDate?: string) {
  const f = (d: string) =>
    new Date(`${d}T12:00:00Z`).toLocaleDateString(lang === 'ar' ? 'ar-DZ-u-nu-latn' : lang === 'en' ? 'en-GB' : 'fr-DZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  if (!date) return '';
  return endDate && endDate !== date ? `${f(date)} – ${f(endDate)}` : f(date);
}

export function NewsCard({ item, compact }: { item: News; compact?: boolean }) {
  const { t, lang, start } = useI18n();
  const alert = item.kind === 'alert';
  const tone = alert ? colors.ochre : colors.sandBtn;
  return (
    <View style={[card, { gap: 8, borderWidth: alert ? 1.5 : 0, borderColor: colors.ochre }, start]}>
      <Row style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Icon name={item.kind === 'event' ? 'calendar' : alert ? 'bell' : 'info'} size={18} color={tone} />
        <Txt variant="tiny" color={tone}>
          {formatDates(lang, item.date, item.kind === 'event' ? item.endDate : undefined)}
        </Txt>
        {alert ? <Pill label={t(S.news.alert)} /> : null}
      </Row>
      <Txt variant="heading">{t(item.title)}</Txt>
      {item.place && t(item.place) ? (
        <Txt variant="small" color={colors.ochre}>
          {t(item.place)}
        </Txt>
      ) : null}
      {t(item.body) ? (
        <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 23 }} numberOfLines={compact ? 3 : undefined}>
          {t(item.body)}
        </Txt>
      ) : null}
    </View>
  );
}
