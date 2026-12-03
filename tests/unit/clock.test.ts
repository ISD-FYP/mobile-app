import { describe, expect, it } from 'vitest';

import { atTime, createDemoClock, hhmm, localDateKey, systemClock } from '@/data/clock';

describe('demo clock', () => {
  it('starts at the virtual time and runs at the given speed', () => {
    let real = 1_000_000;
    const start = Date.UTC(2026, 11, 3, 7, 30);
    const clock = createDemoClock({ startAt: start, speed: 60, realNow: () => real });

    expect(clock.now()).toBe(start);
    real += 1_000;
    expect(clock.now()).toBe(start + 60_000);
    real += 500;
    expect(clock.now()).toBe(start + 90_000);
  });

  it('tracks real time one to one at speed 1', () => {
    let real = 5_000;
    const clock = createDemoClock({ startAt: 500_000, speed: 1, realNow: () => real });
    real += 250;
    expect(clock.now()).toBe(500_250);
  });

  it('brings a window 45 virtual minutes away within a minute of real time at 60x (SHELL-04)', () => {
    let real = 0;
    const breakfast = Date.UTC(2026, 11, 3, 7, 30);
    const clock = createDemoClock({ startAt: breakfast, speed: 60, realNow: () => real });
    const window = breakfast + 45 * 60_000;

    real = 44_000;
    expect(clock.now()).toBeLessThan(window);
    real = 46_000;
    expect(clock.now()).toBeGreaterThan(window);
  });
});

describe('system clock', () => {
  it('stays within a second of Date.now()', () => {
    expect(Math.abs(systemClock.now() - Date.now())).toBeLessThan(1_000);
  });
});

describe('local time helpers', () => {
  const ts = new Date(2026, 11, 3, 7, 35).getTime();

  it('formats HH:mm and the date key from local time', () => {
    expect(hhmm(ts)).toBe('07:35');
    expect(localDateKey(ts)).toBe('2026-12-03');
  });

  it('builds a timestamp from a calendar day and HH:mm', () => {
    const later = atTime(new Date(ts), '08:02');
    expect(hhmm(later)).toBe('08:02');
    expect(localDateKey(later)).toBe('2026-12-03');
  });
});
