import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, layout, space } from '../tokens';

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Set false for screens that manage their own scrolling. */
  scroll?: boolean;
};

/** A screen body: paper background, top safe area, 20px side padding, one column. */
export function Screen({ children, style, scroll = true }: Props) {
  const insets = useSafeAreaInsets();
  const content = { paddingHorizontal: layout.screenPadding, paddingTop: space.m, paddingBottom: space.xxl, flexGrow: 1 };
  return (
    <View style={[{ flex: 1, backgroundColor: color.base100, paddingTop: insets.top }, style]}>
      {scroll ? (
        <ScrollView contentContainerStyle={content} alwaysBounceVertical={false} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[content, { flex: 1 }]}>{children}</View>
      )}
    </View>
  );
}
