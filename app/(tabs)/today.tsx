import { View } from 'react-native';

import { useT } from '@/i18n';
import { Button } from '@/theme/components/Button';
import { Chip, SectionLabel } from '@/theme/components/Chip';
import { NowCard } from '@/theme/components/NowCard';
import { Screen } from '@/theme/components/Screen';
import { Streak } from '@/theme/components/Streak';
import { T } from '@/theme/components/Text';
import { WindowRow } from '@/theme/components/WindowRow';
import { space } from '@/theme/tokens';

const noop = () => {};

/**
 * Today, with sample data. Step 4 swaps the samples for the real timetable:
 * windows generated from the profile (TODAY-01), one-tap logging (TODAY-03),
 * and the self-reported streak (TODAY-04).
 */
export default function TodayScreen() {
  const { t } = useT();

  return (
    <Screen>
      <Chip tone="peach" style={{ marginTop: space.s }}>
        {t('today.stage', 1)}
      </Chip>
      <T kind="title" style={{ marginTop: 6 }}>
        {t('today.title')}
      </T>

      <NowCard
        state="due"
        style={{ marginTop: space.m }}
        kicker={t('now.kind.meal')}
        value="12"
        unit={t('now.unit.minutes')}
        line={t('now.line.meal')}
        buttonLabel={t('now.go')}
        onPress={noop}
      />

      <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.m }}>
        <Button variant="ghost" size="sm" block onPress={noop}>
          {t('quick.wokeUp')}
        </Button>
        <Button variant="ghost" size="sm" block onPress={noop}>
          {t('quick.played')}
        </Button>
      </View>

      <SectionLabel style={{ marginTop: space.m }}>{t('today.windows')}</SectionLabel>

      <View style={{ gap: space.s, marginTop: space.xs }}>
        <WindowRow time="07:35" name={t('window.wake')} done={{ dot: 'sage', text: t('result.ok', '07:41') }} />
        <WindowRow
          time="08:02"
          name={t('window.meal')}
          open
          labels={{ correct: t('log.ok'), accident: t('log.miss'), noGo: t('log.none') }}
          onLog={noop}
        />
      </View>

      <Streak days={3} label={t('streak.label', 3)} spoken={t('streak.spoken', 3)} style={{ marginTop: space.m }} />
    </Screen>
  );
}
