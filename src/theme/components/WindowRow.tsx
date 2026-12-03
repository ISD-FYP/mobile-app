import { View, type StyleProp, type ViewStyle } from 'react-native';

import type { EventType } from '@/domain/schema';

import { cjkText, type DotTone } from '../styles';
import { space } from '../tokens';
import { Card } from './Card';
import { Chip } from './Chip';
import { LogTrio } from './LogTrio';
import { T } from './Text';

type Props = {
  /** "07:35", local time. */
  time: string;
  /** The window kind, for example "晨起". */
  name: string;
  /** Recorded: the row becomes a result chip with a dot and a time. Tapping it edits the entry. */
  done?: { dot: DotTone; text: string; onEdit?: () => void };
  /** Still open: the row shows the three log buttons. */
  open?: boolean;
  labels?: { correct: string; accident: string; noGo: string };
  onLog?: (kind: EventType) => void;
  style?: StyleProp<ViewStyle>;
};

const chipTone: Record<DotTone, 'card' | 'sagePale' | 'peach'> = {
  sage: 'sagePale',
  apricot: 'peach',
  info: 'card',
  hairline: 'card',
};

/** One time window in today's list (TODAY-02, TODAY-03). */
export function WindowRow({ time, name, done, open = false, labels, onLog, style }: Props) {
  return (
    <Card style={[{ paddingVertical: 10, paddingHorizontal: 12 }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <T kind="number" style={{ fontSize: 19, lineHeight: 22, minWidth: 46 }}>
          {time}
        </T>
        <T style={cjkText('600', 14, 18)} numberOfLines={1}>
          {name}
        </T>
      </View>
      {done ? (
        <Chip dot={done.dot} tone={chipTone[done.dot]} onPress={done.onEdit} style={{ marginTop: 6, marginLeft: space.m + 46 }}>
          {done.text}
        </Chip>
      ) : null}
      {open && labels && onLog ? <LogTrio labels={labels} onSelect={onLog} style={{ marginTop: 8 }} /> : null}
    </Card>
  );
}
