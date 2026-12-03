import { useT } from '@/i18n';
import { Card } from '@/theme/components/Card';
import { Screen } from '@/theme/components/Screen';
import { T } from '@/theme/components/Text';
import { space } from '@/theme/tokens';

/** Knowledge base. Browsing, search, the source conflicts, and the ask entry arrive in step 5. */
export default function KbScreen() {
  const { t } = useT();
  return (
    <Screen>
      <T kind="title" style={{ marginTop: space.s }}>
        {t('tab.kb')}
      </T>
      <Card quiet style={{ marginTop: space.l }}>
        <T>{t('kb.placeholder')}</T>
      </Card>
    </Screen>
  );
}
