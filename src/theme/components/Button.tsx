import { Pressable, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { color, layout, radius, space } from '../tokens';
import { outline, pressed, type TextTone } from '../styles';
import { T } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'disabled';
type Size = 'md' | 'sm';

type Props = {
  variant?: ButtonVariant;
  size?: Size;
  /** Stretch to the full width of the row. */
  block?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  /** The label names the action in plain verbs. */
  children: string;
};

const byVariant: Record<ButtonVariant, { box: ViewStyle; tone: TextTone }> = {
  primary: { box: { backgroundColor: color.primary }, tone: 'onColor' },
  secondary: { box: { backgroundColor: color.secondary, ...outline() }, tone: 'espresso' },
  ghost: { box: { backgroundColor: color.card, ...outline() }, tone: 'ink' },
  disabled: { box: { backgroundColor: color.base100, ...outline(2, color.base300) }, tone: 'mute' },
};

/**
 * Pill button. One primary per screen (UI.md section 7).
 * Press feedback is the squash: 2px down and 97% for 120ms (UI.md section 6).
 */
export function Button({
  variant = 'ghost',
  size = 'md',
  block = false,
  onPress,
  disabled = false,
  accessibilityLabel,
  style,
  textStyle,
  children,
}: Props) {
  const v: ButtonVariant = disabled ? 'disabled' : variant;
  const { box, tone } = byVariant[v];

  return (
    <Pressable
      onPress={onPress}
      disabled={v === 'disabled'}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? children}
      accessibilityState={{ disabled: v === 'disabled' }}
      style={({ pressed: down }) => [
        { minHeight: layout.minTap, paddingHorizontal: 18, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
        box,
        v === 'primary' && size === 'md' && { minHeight: 52, paddingHorizontal: space.xl - 2 },
        size === 'sm' && { minHeight: 38, paddingHorizontal: 15 },
        v === 'primary' && size === 'sm' && { minHeight: 44 },
        block && { flex: 1 },
        down && v !== 'disabled' && pressed,
        style,
      ]}
    >
      <T kind="button" tone={tone} style={[{ textAlign: 'center' }, textStyle]} numberOfLines={1}>
        {children}
      </T>
    </Pressable>
  );
}
