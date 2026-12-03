import { View } from 'react-native';
import { Tabs } from 'expo-router';

import { useT } from '@/i18n';

import { StoreKey, useStored } from '@/data/store';
import type { Settings } from '@/domain/schema';

import { TabBar } from '@/theme/components/TabBar';
import { Glyph } from '@/theme/components/icons';
import { T } from '@/theme/components/Text';
import { color, radius, space } from '@/theme/tokens';

export const unstable_settings = {
  anchor: 'today',
};

export default function TabLayout() {
  return (
    <Tabs backBehavior="initialRoute" screenOptions={{ headerShown: false }} tabBar={(props) => <Bar {...props} />} >
      <Tabs.Screen name="today" />
      <Tabs.Screen name="journey" />
      <Tabs.Screen name="kb" />
      <Tabs.Screen name="dog" />
    </Tabs>
  );
}

/** The tab bar, with the demo clock's tag sitting above it whenever the demo clock is on (SHELL-04). */
function Bar(props: React.ComponentProps<typeof TabBar>) {
  const { t } = useT();
  const settings = useStored<Settings>(StoreKey.settings);
  const demo = settings?.demoClock?.enabled ? settings.demoClock : null;

  return (
    <View>
      {demo ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: space.xs, backgroundColor: color.base100 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: space.m, paddingRight: space.l, minHeight: 30, borderRadius: radius.pill, backgroundColor: color.info }}>
            <Glyph name="clockFast" size={18} color={color.infoContent} />
            <T kind="label" tone="onColor" style={{ fontSize: 12.5, lineHeight: 17 }}>
              {t('settings.demoTag', demo.startAt, demo.speed)}
            </T>
          </View>
        </View>
      ) : null}
      <TabBar {...props} />
    </View>
  );
}
