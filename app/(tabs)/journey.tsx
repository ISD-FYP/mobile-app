import { useT } from '@/i18n';
import { Card } from '@/theme/components/Card';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { space } from '@/theme/tokens';

/** Journey. The five housetraining stages and their lesson cards arrive in step 6. */
export default function JourneyScreen() {
  const { t } = useT();
  return (
    <Screen>
      <T kind="title" style={{ marginTop: space.s }}>
        {t('tab.journey')}
      </T>
      <Card quiet style={{ marginTop: space.l }}>
        <T>{t('journey.placeholder')}</T>
      </Card>
    </Screen>
  );
}
