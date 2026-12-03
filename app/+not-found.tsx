import { Link } from 'expo-router';
import { View } from 'react-native';

import { useT } from '@/i18n';
import { Button } from '@/theme/components/Button';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { space } from '@/theme/tokens';

export default function NotFoundScreen() {
  const { t } = useT();
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.l }}>
        <T kind="title">{t('notfound.title')}</T>
        <Link href="/today" asChild>
          <Button variant="secondary">{t('notfound.back')}</Button>
        </Link>
      </View>
    </Screen>
  );
}
