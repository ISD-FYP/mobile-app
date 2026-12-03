import { View, type StyleProp, type ViewStyle } from 'react-native';

import { fonts } from '../styles';
import { color, space } from '../tokens';
import { Card } from './Card';
import { Paw } from './Paw';
import { T } from './Text';

type Props = {
  /** Days in the current streak. */
  days: number;
  /** The label under the paws. It always says the data is self-reported. */
  label: string;
  /** What the paw stamps read as to a screen reader, for example "连续 3 天" (UI.md section 11). */
  spoken: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * The streak as a row of paw prints: one per day, seven at most and then "×N"
 * (UI.md section 7). An earned paw is terracotta; a day without records is a dashed outline.
 */
export function Streak({ days, label, spoken, style }: Props) {
  const earned = Math.max(0, Math.min(days, 7));

  return (
    <Card style={style}>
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
