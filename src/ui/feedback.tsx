import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';

import { useT } from '@/i18n';

import { ruleOf, type AnyRuleId } from '@/domain/scheduling/rules';

import { Card } from '../theme/components/Card';
import { Paw } from '../theme/components/Paw';
import { Sheet } from '../theme/components/Sheet';
import { T } from '../theme/components/Text';
import { color, space } from '../theme/tokens';
import { SourceChips, VerifyTag } from './parts';

/** "Why this time": the rules behind a window, each with its sources and how well it was checked. */
export function RuleSheet({ ids, title, onClose }: { ids: AnyRuleId[]; title: string; onClose: () => void }) {
  const { t } = useT();
  const rules = [...new Set(ids)].map(ruleOf);

  return (
    <Sheet visible onClose={onClose} title={title}>
      <View style={{ gap: space.m, paddingBottom: space.m }}>
        {rules.map((rule) => (
          <Card key={rule.id} tone={rule.id === 'team.params' ? 'peach' : 'card'}>
            <T kind="label" style={{ fontSize: 15, marginBottom: 4 }}>
              {rule.name}
            </T>
            <T kind="body">{rule.value}</T>
            {rule.refs.map((ref) => (
              <View key={ref.source} style={{ marginTop: space.s, gap: space.xs }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
                  <VerifyTag verification={ref.verification} t={t} />
                  <SourceChips ids={[ref.source]} />
                </View>
                {ref.says ? <T kind="caption">{ref.says}</T> : null}
              </View>
            ))}
          </Card>
        ))}
      </View>
    </Sheet>
  );
}

/** A message at the bottom of the screen for a few seconds (UI.md section 7). */
export function Toast({ text, paw = false }: { text: string; paw?: boolean }) {
  if (!text) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 96, alignItems: 'center', paddingHorizontal: space.xl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, backgroundColor: color.neutral, borderRadius: 999, paddingHorizontal: space.l, paddingVertical: space.m }}>
        {paw ? <Paw size={22} /> : null}
        <T kind="body" tone="onColor" style={{ flexShrink: 1 }}>
          {text}
        </T>
      </View>
    </View>
  );
}

/**
 * The paw pop after a correct trip (UI.md section 9). It plays once each time `burst` changes
 * to a new non-zero number.
 */
export function PawBurst({ burst }: { burst: number }) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!burst) return;
    progress.setValue(0);
    Animated.timing(progress, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [burst, progress]);

  if (!burst) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 150, alignItems: 'center' }}>
      <Animated.View
        style={{
          transform: [{ scale: progress.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0.6, 1.15, 1.3] }) }, { rotate: '-12deg' }],
          opacity: progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
        }}
      >
        <Paw size={72} />
      </Animated.View>
    </View>
  );
}

/** Shows a message for a while, then clears it. */
export function useToast(timeout = 2600): { text: string; show: (next: string) => void } {
  const [text, setText] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const show = (next: string) => {
    setText(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setText(''), timeout);
  };

  return { text, show };
}
