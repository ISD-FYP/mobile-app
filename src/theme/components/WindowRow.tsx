import { useState } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { useT } from '@/i18n';
import type { Event, EventType } from '@/domain/schema';
import { hhmm } from '@/data/clock';

import { cjkText, type DotTone } from '../styles';
import { space } from '../tokens';
import { Card } from './Card';
import { Chip } from './Chip';
import { Glyph } from './icons';
import { LogTrio } from './LogTrio';
import { T } from './Text';

export type WindowStatus = 'upcoming' | 'open' | 'logged' | 'unlogged';

type Props = {
  /** "07:35", local time. */
  time: string;
  /** The window kind, for example "晨起". */
  name: string;
  status: WindowStatus;
  /** The entry that answers this window, when there is one. */
  log?: Event;
  labels: { correct: string; accident: string; noGo: string; rule: string; upcoming: string; unlogged: string; add: string };
  onLog: (type: EventType) => void;
  onEdit: (log: Event) => void;
  onRule: () => void;
  style?: StyleProp<ViewStyle>;
};

const byType: Record<EventType, { key: 'result.ok' | 'result.miss' | 'result.none'; dot: DotTone; tone: 'sagePale' | 'peach' | 'card' }> = {
  correct: { key: 'result.ok', dot: 'sage', tone: 'sagePale' },
  accident: { key: 'result.miss', dot: 'apricot', tone: 'peach' },
  no_go: { key: 'result.none', dot: 'hairline', tone: 'card' },
  skipped: { key: 'result.none', dot: 'hairline', tone: 'card' },
};

/** One time window in today's list (TODAY-02, TODAY-03). */
export function WindowRow({ time, name, status, log, labels, onLog, onEdit, onRule, style }: Props) {
  const { t } = useT();
  const [adding, setAdding] = useState(false);
  const quiet = status === 'upcoming' || status === 'unlogged';
  const result = log ? byType[log.type] : null;

  return (
    <Card quiet={quiet} style={[{ paddingVertical: 10, paddingHorizontal: 12 }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <T kind="number" tone={quiet ? 'mute' : 'terracottaDeep'} style={{ fontSize: 19, lineHeight: 22, minWidth: 46 }}>
          {time}
        </T>
        <T style={cjkText('600', 14, 18)} numberOfLines={1}>
          {name}
        </T>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${time} ${name}，${labels.rule}`}
          hitSlop={10}
          onPress={onRule}
          style={{ marginLeft: 'auto', width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}
        >
          <Glyph name="info" size={20} />
        </Pressable>
      </View>

      {result && log ? (
        <Chip dot={result.dot} tone={result.tone} onPress={() => onEdit(log)} style={{ marginTop: 6, marginLeft: space.m + 46 }}>
          {t(result.key, hhmm(Date.parse(log.ts)))}
        </Chip>
      ) : null}

      {status === 'open' ? <LogTrio labels={labels} onSelect={onLog} style={{ marginTop: 8 }} /> : null}

      {status === 'upcoming' ? (
        <T kind="caption" style={{ marginLeft: space.m + 46, marginTop: 4 }}>
          {labels.upcoming}
        </T>
      ) : null}

      {status === 'unlogged' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, marginLeft: space.m + 46, marginTop: 4 }}>
          <T kind="caption">{labels.unlogged}</T>
          <Pressable accessibilityRole="button" onPress={() => setAdding(true)} hitSlop={6} style={{ minHeight: 32, justifyContent: 'center' }}>
            <T kind="label" tone="terracottaDeep" style={{ fontSize: 13 }}>
              {labels.add}
            </T>
          </Pressable>
        </View>
      ) : null}

      {adding ? <LogTrio labels={labels} onSelect={onLog} style={{ marginTop: 8 }} /> : null}
    </Card>
  );
}
