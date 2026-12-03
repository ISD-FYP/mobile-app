import { View, type StyleProp, type ViewStyle } from 'react-native';

import { border, color, radius, space } from '../tokens';
import { cardFill, outline, type CardTone } from '../styles';

type Props = {
  children: React.ReactNode;
  tone?: CardTone;
  /** A 1px hairline instead of the cocoa outline, for cards that should sit back. */
  quiet?: boolean;
  /** The 3px outline, for the one card a screen wants the reader to pick. */
  emphasis?: boolean;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Flat fill, 24px radius, 2px cocoa outline (UI.md section 6). */
export function Card({ children, tone = 'card', quiet = false, emphasis = false, padded = true, style }: Props) {
  return (
    <View
      style={[
        { backgroundColor: cardFill[tone].backgroundColor, borderRadius: radius.box },
        quiet ? { ...outline(border.divider, color.base300) } : outline(emphasis ? border.emphasis : border.width),
        padded && { padding: space.l },
        style,
      ]}
    >
      {children}
    </View>
  );
}
