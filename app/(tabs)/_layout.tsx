import { Tabs } from 'expo-router';

import { TabBar } from '@/theme/components/TabBar';

export const unstable_settings = {
  anchor: 'today',
};

export default function TabLayout() {
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <TabBar {...props} />}
    >
      <Tabs.Screen name="today" />
      <Tabs.Screen name="journey" />
      <Tabs.Screen name="kb" />
      <Tabs.Screen name="dog" />
    </Tabs>
  );
}
