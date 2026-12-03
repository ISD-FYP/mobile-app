import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
// The public entry re-exports the Tabs component but not its bar props.
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';

import { useT } from '@/i18n';
import { border, color, layout, space } from '../tokens';
import { T } from './Text';
import { BookIcon, DogIcon, HouseIcon, RouteIcon } from './icons';

const icons: Record<string, (props: { color: string }) => React.JSX.Element> = {
  today: HouseIcon,
  journey: RouteIcon,
  kb: BookIcon,
  dog: DogIcon,
};

const labelKeys: Record<string, 'tab.today' | 'tab.journey' | 'tab.kb' | 'tab.dog'> = {
  today: 'tab.today',
  journey: 'tab.journey',
  kb: 'tab.kb',
  dog: 'tab.dog',
};

type Props = BottomTabBarProps & { style?: StyleProp<ViewStyle> };

/**
 * Four tabs on card white with a 2px cocoa top line. The active tab has an ink icon and
 * label over a peach pill; inactive tabs use mute (UI.md section 7).
 * The bar receives the safe-area insets and `navigateToTab` from the navigator.
 */
export function TabBar({ state, navigateToTab, insets, style }: Props) {
  const { t } = useT();

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          height: layout.tabBarHeight + insets.bottom,
          paddingBottom: Math.max(insets.bottom, space.m),
          paddingHorizontal: space.s,
          backgroundColor: color.card,
          borderTopWidth: border.width,
          borderTopColor: color.cocoa,
        },
        style,
      ]}
    >
      {state.routes.map((route, index) => {
        const active = index === state.index;
        const Icon = icons[route.name];
        const label = t(labelKeys[route.name] ?? 'tab.today');
        const ink = active ? color.baseContent : color.mute;

        return (
          <Pressable
            key={route.key}
            role="tab"
            aria-selected={active}
            aria-label={label}
            onPress={() => navigateToTab(route.key)}
            style={{ flex: 1, alignItems: 'center', gap: 3 }}
          >
            <View
              style={{
                minWidth: 48,
                height: 30,
                paddingHorizontal: 12,
                borderRadius: 15,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: active ? color.base200 : 'transparent',
              }}
            >
              {Icon ? <Icon color={ink} /> : null}
            </View>
            <T kind="label" tone={active ? 'ink' : 'mute'} style={{ fontSize: 11, fontWeight: '600', letterSpacing: 0 }}>
              {label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}
