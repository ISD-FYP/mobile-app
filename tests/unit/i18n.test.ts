import { describe, expect, it } from 'vitest';

import { locales, messageOf, strings, translator, type Entry } from '@/i18n/strings';

const CJK = /[㐀-鿿]/u;

describe('interface strings', () => {
  it('give both languages a non-empty string or a function for every key', () => {
    for (const entry of Object.values(strings) as Entry<readonly unknown[]>[]) {
      for (const locale of locales) {
        const message = messageOf(entry, locale);
        if (typeof message === 'string') expect(message.trim().length).toBeGreaterThan(0);
        else expect(typeof message).toBe('function');
      }
    }
  });

  it('keep Chinese out of the English strings', () => {
    for (const [key, entry] of Object.entries(strings) as [string, Entry<readonly unknown[]>][]) {
      if (typeof entry.en === 'string') expect(entry.en as string, key).not.toMatch(CJK);
    }
  });
});

describe('translator', () => {
  it('returns plain strings in the asked language', () => {
    expect(translator('zh-CN')('log.miss')).toBe('尿错地方');
    expect(translator('en')('log.miss')).toBe('Elsewhere');
  });

  it('passes arguments to entries that are functions', () => {
    expect(translator('zh-CN')('stage.withDay', 1)).toBe('第 1 天');
    expect(translator('en')('streak.label', 3)).toBe('3 days in a row (self-reported, no sensors yet)');
    expect(translator('en')('now.unit.hours', 20)).toBe('h 20 min');
  });
});
