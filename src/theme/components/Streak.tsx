import { View, type StyleProp, type ViewStyle } from 'react-native';

import { fonts, type CardTone } from '../styles';
import { color, space } from '../tokens';
import { Card } from './Card';
import { Paw } from './Paw';
import { T } from './Text';

type Props = {
  /** Days in the current streak. */
  days: number;
  /** The label under the paws. It always says whose data it is: the owner's own entries, or device records. */
  label: string;
  /** What the paw stamps read as to a screen reader, for example "连续 3 天" (UI.md section 11). */
  spoken: string;
  /** The device streak sits back, so the two streaks are not read as one. */
  tone?: CardTone;
  quiet?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * The streak as a row of paw prints: one per day, seven at most and then "×N"
 * (UI.md section 7). An earned paw is terracotta; a day without records is a dashed outline.
 */
export function Streak({ days, label, spoken, tone = 'card', quiet = false, style }: Props) {
  const earned = Math.max(0, Math.min(days, 7));

  return (
    <Card tone={tone} quiet={quiet} style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }} accessible accessibilityLabel={spoken}>
        {Array.from({ length: Math.max(earned, 1) }, (_, i) => (
          <Paw key={i} on={i < earned} />
        ))}
        {days > 7 ? (
          <T kind="label" tone="mute" style={{ marginLeft: space.xs }}>
            {`×${days}`}
          </T>
        ) : null}
      </View>
      <T style={{ fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, color: color.mute, marginTop: 6 }}>{label}</T>
    </Card>
  );
}
