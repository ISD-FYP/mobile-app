import { describe, expect, it } from 'vitest';

import { color } from '@/theme/tokens';

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (channels[0] ?? 0) + 0.7152 * (channels[1] ?? 0) + 0.0722 * (channels[2] ?? 0);
}

/** WCAG contrast ratio of two hex colors. */
export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

describe('color tokens', () => {
  it('are all six-digit hex, the form React Native parses reliably', () => {
    for (const value of Object.values(color)) expect(value).toMatch(/^#[0-9A-F]{6}$/);
  });

  // Text pairs and minimums from UI.md section 11.
  const pairs: [string, keyof typeof color, keyof typeof color, number][] = [
    ['ink on paper', 'baseContent', 'base100', 4.5],
    ['ink on peach', 'baseContent', 'base200', 4.5],
    ['cream on primary', 'primaryContent', 'primary', 4.5],
    ['espresso on salmon', 'secondaryContent', 'secondary', 4.5],
    ['cream on success', 'successContent', 'success', 4.5],
    ['cream on info', 'infoContent', 'info', 4.5],
    ['cream on error', 'errorContent', 'error', 4.5],
    ['espresso on warning', 'warningContent', 'warning', 4.5],
    ['ink on sage-pale', 'baseContent', 'sagePale', 4.5],
    ['secondary text on paper', 'mute', 'base100', 4.5],
    ['cocoa outline on paper', 'cocoa', 'base100', 3],
  ];

  for (const [name, foreground, background, minimum] of pairs) {
    it(`keep ${name} at ${minimum}:1 or more`, () => {
      expect(contrast(color[foreground], color[background])).toBeGreaterThanOrEqual(minimum);
    });
  }

  it('keep brand terracotta for display size only: it fails 4.5:1 with cream', () => {
    expect(contrast(color.primaryContent, color.terracotta)).toBeLessThan(4.5);
    expect(contrast(color.primaryContent, color.primary)).toBeGreaterThanOrEqual(4.5);
  });
});
