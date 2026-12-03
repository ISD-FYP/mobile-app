import { describe, expect, it } from 'vitest';

import { atTime, hhmm, localDateKey, localMidnight } from '@/data/clock';
import { ageWeeks, generateWindows, intervalForAge, minutesUntil, openUntil } from '@/domain/scheduling/windows';

const DAY = '2026-12-03';
const WEEK = 7 * 86_400_000;
const routine = { wake: '07:30', bed: '22:00', meals: ['07:30', '12:30', '18:30'] };
const noon = atTime(localMidnight(DAY), '12:00');

/** The day's windows for a puppy of a given age, as "HH:mm kind" lines. */
const day = (weeks: number) =>
  generateWindows({ birthDate: localDateKey(noon - weeks * WEEK), routine, dateKey: DAY, now: noon }).map((w) => `${hhmm(w.start)} ${w.kind}`);

describe('age', () => {
  it('counts whole weeks since birth', () => {
    expect(ageWeeks(localDateKey(noon - 16 * WEEK), noon)).toBe(16);
    // Fifteen weeks and five days by the clock is still fifteen whole weeks.
    expect(ageWeeks(localDateKey(noon - 15 * WEEK - 5 * 86_400_000), noon)).toBe(15);
  });
});

describe('interval by age (TODAY-01)', () => {
  it('follows the SF SPCA table and its 30-minute extension between the last two rows', () => {
    expect(intervalForAge(8)).toEqual({ minutes: 60, ruleId: 'sfspca.bladder' });
    expect(intervalForAge(10)).toEqual({ minutes: 60, ruleId: 'sfspca.bladder' });
    expect(intervalForAge(12)).toEqual({ minutes: 120, ruleId: 'sfspca.bladder' });
    expect(intervalForAge(14)).toEqual({ minutes: 180, ruleId: 'sfspca.bladder' });
    expect(intervalForAge(16)).toEqual({ minutes: 210, ruleId: 'sfspca.extend' });
    expect(intervalForAge(30)).toEqual({ minutes: 240, ruleId: 'sfspca.bladder' });
  });
});

describe('the day\'s windows', () => {
  it('puts an anchor after each meal and fills the gaps every hour for an 8-week puppy', () => {
    expect(day(8)).toEqual([
      '07:30 wake', '07:45 meal',
      '08:45 interval', '09:45 interval', '10:45 interval', '11:45 interval',
      '12:45 meal',
      '13:45 interval', '14:45 interval', '15:45 interval', '16:45 interval', '17:45 interval',
      '18:45 meal',
      '19:45 interval', '20:45 interval',
      '22:00 bed',
    ]);
  });

  it('spaces the fills by the interval for a 16-week puppy', () => {
    expect(day(16)).toEqual(['07:30 wake', '07:45 meal', '11:15 interval', '12:45 meal', '16:15 interval', '18:45 meal', '22:00 bed']);
  });

  it('never places a fill within 30 minutes before the next anchor', () => {
    const windows = generateWindows({ birthDate: localDateKey(noon - 8 * WEEK), routine, dateKey: DAY, now: noon });
    for (let i = 1; i < windows.length; i++) {
      const prev = windows[i - 1]!;
      const cur = windows[i]!;
      if (cur.kind === 'interval') expect(cur.start - prev.start).toBeGreaterThanOrEqual(30 * 60_000);
      if (prev.kind === 'interval') expect(cur.start - prev.end).toBeGreaterThanOrEqual(30 * 60_000);
    }
  });

  it('gives each window an id built from the date and kind, so a log finds it again', () => {
    const windows = generateWindows({ birthDate: localDateKey(noon - 8 * WEEK), routine, dateKey: DAY, now: noon });
    expect(windows.map((w) => w.id).slice(0, 4)).toEqual([`${DAY}:wake:0`, `${DAY}:meal:0`, `${DAY}:interval:0`, `${DAY}:interval:1`]);
    expect(new Set(windows.map((w) => w.id)).size).toBe(windows.length);
  });

  it('carries the rule behind it', () => {
    const windows = generateWindows({ birthDate: localDateKey(noon - 16 * WEEK), routine, dateKey: DAY, now: noon });
    expect(windows.find((w) => w.kind === 'meal')?.ruleId).toBe('timing.mealWindow');
    expect(windows.find((w) => w.kind === 'interval')?.ruleId).toBe('sfspca.extend');
  });
});

describe('openUntil and minutesUntil', () => {
  const windows = generateWindows({ birthDate: localDateKey(noon - 8 * WEEK), routine, dateKey: DAY, now: noon });

  it('keeps a window open until the next one starts', () => {
    expect(hhmm(openUntil(windows, 0))).toBe('07:45');
    expect(hhmm(openUntil(windows, 2))).toBe('09:45');
    expect(hhmm(openUntil(windows, windows.length - 1))).toBe('22:30');
  });

  it('rounds the countdown up to whole minutes and stops at zero', () => {
    expect(minutesUntil(windows[0]!.start, windows[0]!.start - 1)).toBe(1);
    expect(minutesUntil(windows[0]!.start, windows[0]!.start + 60_000)).toBe(0);
  });
});
