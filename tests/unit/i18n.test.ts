import { describe, expect, it } from 'vitest';

import en from '@/i18n/en';
import zhCN from '@/i18n/zh-CN';
import { format, translate } from '@/i18n/dictionaries';

describe('dictionaries', () => {
  it('give English the same keys as zh-CN', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(zhCN).sort());
  });

  it('leave no English string empty', () => {
    for (const value of Object.values(en)) {
      if (typeof value === 'string') expect(value.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('translate', () => {
  it('returns plain strings in the asked language', () => {
    expect(translate('zh-CN', 'log.miss')).toBe('尿错地方');
    expect(translate('en', 'log.miss')).toBe('Elsewhere');
  });

  it('passes arguments to entries that are functions', () => {
    expect(translate('zh-CN', 'today.stage', 1)).toBe('观察期 · 第 1 天');
    expect(translate('en', 'streak.label', 3)).toBe('3 days in a row (self-reported, no sensors yet)');
  });
});

describe('format', () => {
  it('calls a function entry and passes a string through', () => {
    expect(format((n: number) => `day ${n}`, [4])).toBe('day 4');
    expect(format('plain', [])).toBe('plain');
  });
});
