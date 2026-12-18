import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { PageHeader } from '@/components/kit';
import { SiteMap } from '@/components/site-map';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors } from '@/theme';

/** The offline map on its own page, for links from elsewhere (the 360 Tours tab shows it inline). */
export default function MapScreen() {
  const { t } = useI18n();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 14, paddingBottom: 28 }}>
        <PageHeader eyebrow={t(S.map.offlineNote)} title={t(S.map.title)} />
        <SiteMap />
      </ScrollView>
    </SafeAreaView>
  );
}
