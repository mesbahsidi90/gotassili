import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { PageHeader, SectionTitle, Txt } from '@/components/kit';
import { NewsCard } from '@/components/news-card';
import { useContent } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { track } from '@/stats';
import { colors } from '@/theme';

/** "What's on": upcoming events and announcements written in the admin dashboard. */
export default function NewsScreen() {
  const { t } = useI18n();
  const { events, posts } = useContent();

  useEffect(() => track('news'), []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 14, paddingBottom: 32 }}>
        <PageHeader eyebrow={t(S.news.eyebrow)} title={t(S.news.title)} />
        {events.length === 0 && posts.length === 0 && (
          <Txt variant="body" color={colors.muted} style={{ marginTop: 6 }}>
            {t(S.news.empty)}
          </Txt>
        )}
        {events.length > 0 && <SectionTitle>{t(S.news.events)}</SectionTitle>}
        {events.map((n) => (
          <NewsCard key={n.id} item={n} />
        ))}
        {posts.length > 0 && <SectionTitle>{t(S.news.posts)}</SectionTitle>}
        {posts.map((n) => (
          <NewsCard key={n.id} item={n} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
