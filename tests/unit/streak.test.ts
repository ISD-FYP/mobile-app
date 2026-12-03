import { describe, expect, it } from 'vitest';

import { atTime, localDateKey, localMidnight } from '@/data/clock';
import { createEvent } from '@/domain/events';
import type { Event, EventType } from '@/domain/schema';
import { computeStreak } from '@/domain/streak';

const DAY = 86_400_000;
const today = atTime(localMidnight('2026-12-03'), '09:00');

/** An entry logged `daysAgo` at eight in the morning. */
const log = (daysAgo: number, type: EventType): Event => createEvent({ now: today - daysAgo * DAY - 3_600_000, type });

describe('the self-reported streak (TODAY-04)', () => {
  it('counts three clean recorded days', () => {
    expect(computeStreak([log(2, 'correct'), log(1, 'correct'), log(0, 'correct')], today).days).toBe(3);
  });

  it('resets on an accident and starts again from the next clean day', () => {
    expect(computeStreak([log(2, 'correct'), log(1, 'accident'), log(0, 'correct')], today).days).toBe(1);
  });

  it('is zero when today has nothing recorded and yesterday had an accident', () => {
    expect(computeStreak([log(2, 'correct'), log(1, 'accident')], today).days).toBe(0);
  });

  it('skips a day without records instead of counting it or resetting', () => {
    expect(computeStreak([log(2, 'correct'), log(0, 'correct')], today).days).toBe(2);
  });

  it('still shows the streak in the morning, before anything is logged today', () => {
    const info = computeStreak([log(3, 'correct'), log(2, 'correct'), log(1, 'correct')], today);
    expect(info.days).toBe(3);
    expect(info.todayRecorded).toBe(false);
  });

  it('treats a trip where nothing happened as a recorded, clean day', () => {
    expect(computeStreak([log(1, 'no_go'), log(0, 'correct')], today).days).toBe(2);
  });

  it('is zero with no entries, and ignores entries dated in the future', () => {
    expect(computeStreak([], today).days).toBe(0);
    expect(computeStreak([log(-1, 'correct')], today).days).toBe(0);
  });

  it('reports an accident today', () => {
    const info = computeStreak([log(0, 'accident')], today);
    expect(info.todayAccident).toBe(true);
    expect(info.days).toBe(0);
  });
});
