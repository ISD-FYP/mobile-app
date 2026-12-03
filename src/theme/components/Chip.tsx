import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { cardFill, dotColor, outline, pressed, type CardTone, type DotTone } from '../styles';
import { radius, space } from '../tokens';
import { T } from './Text';

type Props = {
  children: string;
  tone?: CardTone;
  /** A small colored dot in front of the label; source chips use it for the check status. */
  dot?: DotTone;
  /** With a handler the chip becomes a button, for a result chip that opens the entry for editing. */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Pill, 32px tall, 14px bold label (UI.md section 7). */
export function Chip({ children, tone = 'card', dot, onPress, style }: Props) {
  const box: StyleProp<ViewStyle> = [
    {
      minHeight: 32,
      paddingHorizontal: space.m,
      paddingVertical: space.xs,
      borderRadius: radius.pill,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'flex-start',
    },
    { backgroundColor: cardFill[tone].backgroundColor },
    outline(),
    style,
  ];
  const content = (
    <>
      {dot ? <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: dotColor[dot] }} /> : null}
      <T kind="label" tone="ink" style={{ fontSize: 13, lineHeight: 18 }}>
        {children}
      </T>
    </>
  );

  if (!onPress) return <View style={box}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={children}
      onPress={onPress}
      style={({ pressed: down }) => [box, down && pressed]}
    >
      {content}
    </Pressable>
  );
}

/** The muted line of a section title inside a screen. */
export function SectionLabel({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  return (
    <T kind="label" tone="mute" style={[{ fontSize: 13, letterSpacing: 0.5, marginHorizontal: space.xs }, style]}>
      {children}
    </T>
  );
}
