import { localDateKey, localMidnight } from '@/data/clock';

import type { Event } from './schema';
import { TEAM_PARAMS } from './scheduling/rules';

export type DayTally = { recorded: boolean; accident: boolean };

/** One line per local day: was anything recorded, and was there an accident. */
export function tallyByDay(events: Event[], now: number): Map<string, DayTally> {
  const today = localDateKey(now);
  const map = new Map<string, DayTally>();
  for (const e of events) {
    const key = localDateKey(Date.parse(e.ts));
    if (key > today) continue;
    const day = map.get(key) ?? { recorded: false, accident: false };
    day.recorded = true;
    if (e.type === 'accident') day.accident = true;
    map.set(key, day);
  }
  return map;
}

export interface StreakInfo {
  /** Clean, recorded days in a row, counting unrecorded days as neither. */
  days: number;
  todayRecorded: boolean;
  todayAccident: boolean;
}

/**
 * The self-reported streak (TODAY-04). A day counts when something was recorded and none of it
 * was an accident. Days without records are skipped: they neither add a day nor reset the count.
 * Walking back from today stops at the first recorded day with an accident. This rule is the
 * product team's proposal; the sources do not define it.
 */
export function computeStreak(events: Event[], now: number): StreakInfo {
  const map = tallyByDay(events, now);
  const todayKey = localDateKey(now);
  const today = map.get(todayKey);
  let days = 0;
  // Step by calendar day rather than by 24h, so daylight-saving changes cannot repeat or skip a day.
  for (let i = 0; i < 3660; i++) {
    const cursor = new Date(localMidnight(todayKey));
    cursor.setDate(cursor.getDate() - i);
    const day = map.get(localDateKey(cursor.getTime()));
    if (!day) continue;
    if (day.accident) break;
    days += 1;
  }
  return { days, todayRecorded: Boolean(today?.recorded), todayAccident: Boolean(today?.accident) };
}

export function upgradeEligible(streakDays: number): boolean {
  return streakDays >= TEAM_PARAMS.upgradeStreakDays;
}
