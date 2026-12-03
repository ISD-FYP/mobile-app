import { useState } from 'react';
import { Image, View, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { border, color, radius, space } from '../tokens';
import { Button } from './Button';
import { Paw } from './Paw';
import { T } from './Text';

export type NowState = 'upcoming' | 'due' | 'done';

type Base = {
  /** The window kind in eyebrow style, for example "饭后窗口". */
  kicker: string;
  /** The countdown, as a string so the caller formats it. */
  value: string;
  unit?: string;
  /** One line of instruction. */
  line: string;
  style?: StyleProp<ViewStyle>;
  /** Overrides for the big number, for a word instead of a countdown. */
  valueStyle?: StyleProp<TextStyle>;
};

type Props = Base &
  (
    | {
        state?: 'upcoming' | 'due';
        buttonLabel: string;
        onPress?: () => void;
        result?: never;
      }
    | {
        state: 'done';
        /** Shown beside a paw stamp, for example "尿对了 · 07:41". */
        result: string;
        buttonLabel?: never;
        onPress?: never;
      }
  );

const fill: Record<NowState, string> = {
  upcoming: color.base200,
  due: color.secondary,
  done: color.sagePale,
};

const puppy = { position: 'absolute', right: 10, bottom: 0, width: 83, height: 118 } as const;

/**
 * The doghouse: the card that says what to do now. Full width, arch top, 3px cocoa
 * outline, the puppy flush with the bottom edge (UI.md section 7).
 * States: upcoming (peach), due now (salmon, espresso text), done (sage-pale, a paw stamp).
 */
export function NowCard({
  state = 'upcoming',
  kicker,
  value,
  unit,
  line,
  buttonLabel = '',
  onPress,
  result = '',
  style,
  valueStyle,
}: Props) {
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  // A native border radius cannot be a percentage, so the arch is measured: half the width.
  const arch = width > 0 ? width / 2 : radius.box;
  const textTone = state === 'due' ? 'espresso' : 'ink';

  return (
    <View
      onLayout={onLayout}
      style={[
        {
          backgroundColor: fill[state],
          borderTopLeftRadius: arch,
          borderTopRightRadius: arch,
          borderBottomLeftRadius: radius.box,
          borderBottomRightRadius: radius.box,
          borderWidth: border.emphasis,
          borderColor: color.cocoa,
          minHeight: 264,
          // Keep the copy below the curved roof, including long English labels.
          paddingTop: 56,
          paddingBottom: space.l,
          paddingHorizontal: space.xl,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <T kind="label" tone={textTone} style={{ textAlign: 'center', fontSize: 12.5, letterSpacing: 0.5 }}>
        {kicker}
      </T>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
        <T kind="display" tone={textTone} style={valueStyle}>
          {value}
        </T>
        {unit ? (
          <T kind="body" tone={textTone} style={{ marginLeft: space.xs, marginBottom: 6 }}>
            {unit}
          </T>
        ) : null}
      </View>
      <T
        kind="body"
        tone={textTone}
        style={{ width: 176, marginTop: space.s, fontSize: 13.5, lineHeight: 20, minHeight: 40 }}
      >
        {line}
      </T>
      {state === 'done' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 52 }}>
          <Paw size={28} />
          <T kind="label" tone="ink" style={{ fontSize: 15 }}>
            {result}
          </T>
        </View>
      ) : (
        <Button variant="primary" onPress={onPress} style={{ marginTop: space.m, alignSelf: 'flex-start' }}>
          {buttonLabel}
        </Button>
      )}
      <Image
        source={require('../../../assets/images/puppy.png')}
        style={puppy}
        accessibilityRole="image"
        accessibilityLabel="小狗"
      />
    </View>
  );
}
