import { Modal, Pressable, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { border, color, layout, radius, space } from '../tokens';
import { T } from './Text';
import { useT } from '@/i18n';

import { Glyph } from './icons';

type Props = {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** A card that slides up from the bottom edge with a dimmed backdrop (UI.md section 7). */
export function Sheet({ visible, onClose, title, children, style }: Props) {
  const insets = useSafeAreaInsets();
  const { t } = useT();
  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose} accessibilityViewIsModal>
      {/* The backdrop only dismisses. It is not a button, because the sheet inside has buttons of its own. */}
      <Pressable onPress={onClose} accessible={false} style={{ flex: 1, backgroundColor: 'rgba(45, 37, 30, 0.45)', justifyContent: 'flex-end' }}>
        <Pressable
          testID="sheet"
          style={[
            {
              width: '100%',
              maxWidth: layout.maxWidth,
              alignSelf: 'center',
              backgroundColor: color.card,
              borderTopLeftRadius: radius.box,
              borderTopRightRadius: radius.box,
              borderTopWidth: border.emphasis,
              borderColor: color.cocoa,
              paddingBottom: Math.max(insets.bottom, space.l),
            },
            style,
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: space.l, paddingHorizontal: layout.screenPadding }}>
            <T kind="heading" style={{ fontSize: 20 }}>
              {title}
            </T>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              onPress={onClose}
              hitSlop={10}
              style={{ width: layout.minTap, height: layout.minTap, alignItems: 'center', justifyContent: 'center' }}
            >
              <Glyph name="close" />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: layout.screenPadding, paddingTop: space.s }} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
