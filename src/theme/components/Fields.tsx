import { useState } from 'react';
import { Pressable, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

import { cjkText, outline, pressed } from '../styles';
import { border, color, layout, radius, space } from '../tokens';
import { T } from './Text';

type FieldProps = { label: string; hint?: string; style?: StyleProp<ViewStyle> };

function FieldLabel({ children }: { children: string }) {
  return <T style={{ ...cjkText('600', 14, 20), marginBottom: space.s }}>{children}</T>;
}

function Hint({ children }: { children?: string }) {
  return children ? <T kind="caption" style={{ marginTop: space.xs }}>{children}</T> : null;
}

/** One-line text input: 20px radius, card fill, cocoa outline that turns terracotta on focus (UI.md section 6). */
export function TextField({ label, hint, style, ...input }: FieldProps & React.ComponentProps<typeof TextInput>) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={style}>
      <FieldLabel>{label}</FieldLabel>
      <TextInput
        {...input}
        accessibilityLabel={label}
        placeholderTextColor={color.mute}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          { minHeight: 52, borderRadius: radius.field, backgroundColor: color.card, paddingHorizontal: space.l, ...cjkText('400', 16, 24) },
          outline(border.width, focused ? color.primary : color.cocoa),
        ]}
      />
      <Hint>{hint}</Hint>
    </View>
  );
}

type StepperProps = FieldProps & {
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
  step?: number;
  /** How the number reads, for example "8 周". */
  format?: (value: number) => string;
  /** False when a parent already shows the label; it still names the buttons. */
  showLabel?: boolean;
};

/** A value with a minus and a plus button on each side. */
export function Stepper({ label, hint, value, onChange, min, max, step = 1, format = String, showLabel = true, style }: StepperProps) {
  return (
    <View style={style}>
      {showLabel ? <FieldLabel>{label}</FieldLabel> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <StepButton kind="minus" label={label} disabled={value <= min} onPress={() => onChange(Math.max(min, value - step))} />
        <View style={{ flex: 1, minHeight: 52, borderRadius: radius.field, backgroundColor: color.base200, alignItems: 'center', justifyContent: 'center' }}>
          <T kind="number" style={{ fontSize: 26, lineHeight: 30 }}>
            {format(value)}
          </T>
        </View>
        <StepButton kind="plus" label={label} disabled={value >= max} onPress={() => onChange(Math.min(max, value + step))} />
      </View>
      <Hint>{hint}</Hint>
    </View>
  );
}

function StepButton({ kind, label, disabled, onPress }: { kind: 'minus' | 'plus'; label: string; disabled: boolean; onPress: () => void }) {
  const sign = kind === 'plus' ? '+' : '−';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${sign}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed: down }) => [
        { width: 52, height: 52, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
        { backgroundColor: disabled ? color.base100 : color.card },
        outline(border.width, disabled ? color.base300 : color.cocoa),
        down && pressed,
      ]}
    >
      <T kind="number" tone={disabled ? 'mute' : 'ink'} style={{ fontSize: 26, lineHeight: 30 }}>
        {sign}
      </T>
    </Pressable>
  );
}

type TimeProps = FieldProps & { value: string; onChange: (hhmm: string) => void };

const pad = (n: number) => String(n).padStart(2, '0');

/** A time of day, as an hour stepper and a five-minute stepper. */
export function TimeField({ label, hint, value, onChange, style }: TimeProps) {
  const [h, m] = value.split(':').map(Number);
  const hour = h ?? 0;
  const minute = m ?? 0;
  return (
    <View style={style}>
      <FieldLabel>{label}</FieldLabel>
      <View style={{ flexDirection: 'row', gap: space.s }}>
        <Stepper label={`${label}，小时`} value={hour} min={0} max={23} format={pad} showLabel={false} onChange={(next) => onChange(`${pad(next)}:${pad(minute)}`)} style={{ flex: 1 }} />
        <Stepper label={`${label}，分钟`} value={minute} min={0} max={55} step={5} format={pad} showLabel={false} onChange={(next) => onChange(`${pad(hour)}:${pad(next)}`)} style={{ flex: 1 }} />
      </View>
      <Hint>{hint}</Hint>
    </View>
  );
}

export type Choice<T extends string> = { value: T; label: string; hint?: string };

type ChoiceProps<T extends string> = FieldProps & {
  options: Choice<T>[];
  value: T | undefined;
  onChange: (next: T) => void;
  columns?: 1 | 2;
};

/** Option cards. The chosen one takes a peach fill and the emphasis outline. */
export function Choices<T extends string>({ label, hint, options, value, onChange, columns = 2, style }: ChoiceProps<T>) {
  return (
    <View style={style}>
      <FieldLabel>{label}</FieldLabel>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              aria-checked={selected}
              accessibilityLabel={option.label}
              onPress={() => onChange(option.value)}
              style={({ pressed: down }) => [
                { flexGrow: 1, flexBasis: columns === 2 ? '44%' : '100%', minHeight: layout.minTap + 8, borderRadius: radius.box, paddingHorizontal: space.l, paddingVertical: space.m },
                { backgroundColor: selected ? color.base200 : color.card },
                outline(selected ? border.emphasis : border.width, selected ? color.primary : color.cocoa),
                down && pressed,
              ]}
            >
              <T style={cjkText('600', 15.5, 21)}>{option.label}</T>
              {option.hint ? <T style={{ ...cjkText('400', 12.5, 17, color.mute), marginTop: 2 }}>{option.hint}</T> : null}
            </Pressable>
          );
        })}
      </View>
      <Hint>{hint}</Hint>
    </View>
  );
}
