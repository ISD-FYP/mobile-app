import { Platform, type TextStyle, type ViewStyle } from 'react-native';

import { border, color, fontFamily, fontSize, radius, space } from './tokens';

/**
 * A comma-separated stack is CSS only. Native gets the bare family and relies on
 * the system fallback for Chinese (PingFang SC on Apple devices, Noto Sans SC elsewhere).
 */
const pick = (web: string, native: string) => Platform.select({ web, default: native }) ?? native;

export const fonts = {
  sans: pick(
    `${fontFamily.sans}, "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif`,
    fontFamily.sans,
  ),
  display: pick(
    `${fontFamily.display}, Georgia, "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", serif`,
    fontFamily.display,
  ),
} as const;

export type TextKind = 'display' | 'number' | 'title' | 'heading' | 'body' | 'label' | 'caption' | 'eyebrow' | 'button';
export type TextTone = 'ink' | 'body' | 'mute' | 'terracotta' | 'terracottaDeep' | 'espresso' | 'onColor';

const toneColor: Record<TextTone, string> = {
  ink: color.baseContent,
  body: color.body,
  mute: color.mute,
  terracotta: color.terracotta,
  terracottaDeep: color.primary,
  espresso: color.secondaryContent,
  onColor: color.primaryContent,
};

const base: Record<TextKind, TextStyle> = {
  display: { fontFamily: fonts.display, fontWeight: '900', fontSize: fontSize.display, lineHeight: Math.round(fontSize.display * 1.1) },
  number: { fontFamily: fonts.display, fontWeight: '900', fontSize: fontSize.number, lineHeight: Math.round(fontSize.number * 1.1) },
  title: { fontFamily: fonts.display, fontWeight: '600', fontSize: fontSize.title, lineHeight: Math.round(fontSize.title * 1.2) },
  heading: { fontFamily: fonts.display, fontWeight: '600', fontSize: fontSize.heading, lineHeight: Math.round(fontSize.heading * 1.3) },
  body: { fontFamily: fonts.sans, fontWeight: '400', fontSize: fontSize.body, lineHeight: Math.round(fontSize.body * 1.6) },
  label: { fontFamily: fonts.sans, fontWeight: '800', fontSize: fontSize.label, lineHeight: Math.round(fontSize.label * 1.4) },
  caption: { fontFamily: fonts.sans, fontWeight: '400', fontSize: fontSize.caption, lineHeight: Math.round(fontSize.caption * 1.4) },
  eyebrow: {
    fontFamily: fonts.sans,
    fontWeight: '800',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  button: { fontFamily: fonts.sans, fontWeight: '800', fontSize: fontSize.button, lineHeight: Math.round(fontSize.button * 1.2) },
};

const defaultTone: Record<TextKind, TextTone> = {
  display: 'terracottaDeep',
  number: 'terracottaDeep',
  title: 'ink',
  heading: 'ink',
  body: 'body',
  label: 'ink',
  caption: 'mute',
  eyebrow: 'terracottaDeep',
  button: 'onColor',
};

export function textStyle(kind: TextKind = 'body', tone: TextTone = defaultTone[kind]): TextStyle {
  return { ...base[kind], color: toneColor[tone] };
}

/** The cocoa sticker outline every outlined shape carries. */
export const outline = (width: number = border.width, line: string = color.cocoa): ViewStyle => ({
  borderWidth: width,
  borderColor: line,
});

/** Card fill by tone, with the text color that passes contrast on it (UI.md section 6). */
export const cardFill = {
  card: { backgroundColor: color.card, text: color.baseContent },
  paper: { backgroundColor: color.base100, text: color.baseContent },
  peach: { backgroundColor: color.base200, text: color.baseContent },
  salmon: { backgroundColor: color.secondary, text: color.secondaryContent },
  sagePale: { backgroundColor: color.sagePale, text: color.baseContent },
  puppy: { backgroundColor: color.puppy, text: color.baseContent },
  apricot: { backgroundColor: color.apricot, text: color.baseContent },
} as const;

export type CardTone = keyof typeof cardFill;

export const dotColor = {
  sage: color.sage,
  apricot: color.warning,
  info: color.info,
  hairline: color.base300,
} as const;

export type DotTone = keyof typeof dotColor;

/** Press feedback shared by every tappable element (UI.md section 6). */
export const pressed: ViewStyle = { transform: [{ translateY: 2 }, { scale: 0.97 }] };

/** Chinese next to the Latin families: the system face at the given weight. */
export const cjkText = (weight: '400' | '600', size: number, line: number, ink: string = color.baseContent): TextStyle => ({
  fontFamily: fonts.sans,
  fontWeight: weight,
  fontSize: size,
  lineHeight: line,
  color: ink,
});

export const shared = {
  row: { flexDirection: 'row', alignItems: 'center' } as ViewStyle,
  grow: { flex: 1 } as ViewStyle,
  gapS: { gap: space.s } as ViewStyle,
  gapM: { gap: space.m } as ViewStyle,
  pill: { borderRadius: radius.pill } as ViewStyle,
} as const;
