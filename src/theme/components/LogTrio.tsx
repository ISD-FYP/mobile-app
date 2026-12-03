import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import type { EventType } from '@/domain/schema';

import { cjkText, outline, pressed } from '../styles';
import { color, radius } from '../tokens';
import { T } from './Text';

type Props = {
  labels: { correct: string; accident: string; noGo: string };
  onSelect: (kind: EventType) => void;
  style?: StyleProp<ViewStyle>;
};

const faces: { kind: EventType; label: (l: Props['labels']) => string; background: string }[] = [
  { kind: 'correct', label: (l) => l.correct, background: color.sagePale },
  // An accident is a normal thing to record: peach, never error red (UI.md section 1).
  { kind: 'accident', label: (l) => l.accident, background: color.base200 },
  { kind: 'no_go', label: (l) => l.noGo, background: color.card },
];

/** The three one-tap log buttons of an open time window (TODAY-03). */
export function LogTrio({ labels, onSelect, style }: Props) {
  return (
    <View style={[{ flexDirection: 'row', gap: 6, width: '100%' }, style]}>
      {faces.map(({ kind, label, background }) => (
        <Pressable
          key={kind}
          accessibilityRole="button"
          accessibilityLabel={label(labels)}
          onPress={() => onSelect(kind)}
          style={({ pressed: down }) => [
            { flex: 1, minHeight: 36, paddingVertical: 6, paddingHorizontal: 10, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
            { backgroundColor: background },
            outline(),
            down && pressed,
          ]}
        >
          <T style={[cjkText('600', 12.5, 17), { textAlign: 'center' }]}>
            {label(labels)}
          </T>
        </Pressable>
      ))}
    </View>
  );
}
