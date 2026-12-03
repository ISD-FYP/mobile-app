/**
 * Puppy's Corner app tokens.
 *
 * The source of truth is design-guideline/UI.md (v1). Hex values are used everywhere:
 * React Native's support for oklch() depends on the version and was not verified.
 * Components never hard-code a color; they take it from here.
 */

export const color = {
  // semantic roles (daisyUI theme "puppy-corner")
  base100: '#FAF7F1', // paper: canvas and screens
  base200: '#FFEEDC', // peach: the logo's ground, soft fill, arch cards
  base300: '#E3D9C8', // hairline: quiet dividers
  baseContent: '#3F5246', // ink: titles
  primary: '#B85426', // terracotta, one step deeper so 16px labels pass 4.5:1
  primaryContent: '#FFFEFB',
  secondary: '#E8A68B', // salmon: the logo roof
  secondaryContent: '#2D251E', // espresso
  accent: '#D9B481', // caramel
  accentContent: '#2D251E',
  neutral: '#5A4F45', // night-line
  neutralContent: '#FAF7F1',
  info: '#3F789E',
  infoContent: '#FFFEFB',
  success: '#6D7A5C', // sage, one step deeper
  successContent: '#FFFEFB',
  warning: '#D18351', // apricot
  warningContent: '#2D251E',
  error: '#BF3F38',
  errorContent: '#FFFEFB',

  // brand colors the semantic roles do not cover
  card: '#FFFEFB',
  terracotta: '#C05B2E', // display numerals and illustrations only (24px and larger)
  sage: '#7E8C6D', // progress bars, connectors
  sagePale: '#D7D8C4', // the logo walls
  puppy: '#FAD8AE', // the logo puppy
  apricot: '#F4E2D4',
  cocoa: '#9C7868', // outlines and icons, from the logo's line
  body: '#4F5B50', // long reading text
  mute: '#7D6F61', // secondary text, 4.5:1 on paper
} as const;

export type ColorName = keyof typeof color;

export const fontFamily = {
  display: 'Fraunces',
  sans: 'Nunito',
} as const;

/** px. selector 16, field 20, box 24 are the daisyUI radius tokens. */
export const radius = {
  selector: 16,
  field: 20,
  box: 24,
  tile: 12,
  pill: 999,
} as const;

/** px. */
export const border = {
  width: 2, // cocoa sticker outline
  emphasis: 3, // the doghouse card and a pressed emphasis
  divider: 1, // hairline
} as const;

/** 4px grid. */
export const space = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 24,
  xxl: 32,
} as const;

/** px. Nothing goes below caption. */
export const fontSize = {
  caption: 12,
  label: 14,
  body: 16,
  button: 17,
  heading: 22,
  title: 28,
  number: 40,
  display: 56,
} as const;

/** One column, centered on the web. */
export const layout = {
  maxWidth: 430,
  screenPadding: 20,
  minTap: 44,
  rowMinHeight: 56,
  tabBarHeight: 78,
} as const;
