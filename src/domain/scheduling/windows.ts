/**
 * The day's high-risk windows (TODAY-01). Pure: same inputs give the same windows.
 *
 * Anchors come first (waking up, after each meal, before bed), then interval fills step forward
 * from each anchor by the bladder interval for the puppy's age. Fills that fall too close to an
 * anchor are dropped. Windows are not stored: the id is built from the date and kind, so a log
 * entry finds its window again on any device.
 */
import { atTime, localMidnight } from '@/data/clock';

import type { Routine } from '../schema';
import { TEAM_PARAMS, type RuleId } from './rules';

export type WindowKind = 'wake' | 'meal' | 'interval' | 'bed';

export interface Window {
  id: string;
  kind: WindowKind;
  start: number;
  end: number;
  ruleId: RuleId;
  /** Which meal of the day this follows. */
  meal?: number;
}

type Draft = Omit<Window, 'id'>;

export interface SchedParams {
  /** How long a window stays open for logging. */
  windowSpanMin: number;
  /** The smallest gap between two windows. */
  minGapMin: number;
  mealDelayMin: number;
  mealWindowMin: number;
}

export const DEFAULT_PARAMS: SchedParams = {
  windowSpanMin: TEAM_PARAMS.windowSpanMin,
  minGapMin: TEAM_PARAMS.minGapMin,
  mealDelayMin: TEAM_PARAMS.mealDelayMin,
  mealWindowMin: TEAM_PARAMS.mealWindowMin,
};

const MIN = 60_000;
const WEEK = 7 * 24 * 60 * MIN;

/** Whole weeks since birth, counted in local days. */
export function ageWeeks(birthDate: string, now: number): number {
  const born = localMidnight(birthDate).getTime();
  return Math.max(0, Math.floor((now - born) / WEEK));
}

export function ageMonths(weeks: number): number {
  return Math.floor((weeks / 4.345) * 10) / 10;
}

/**
 * Interval from the SF SPCA table, with its "add 30 minutes every one to two weeks from three
 * months" rule applied between the 13-to-16-week and the 4-month rows.
 */
export function intervalForAge(weeks: number): { minutes: number; ruleId: RuleId } {
  if (weeks <= 10) return { minutes: 60, ruleId: 'sfspca.bladder' };
  if (weeks <= 12) return { minutes: 120, ruleId: 'sfspca.bladder' };
  if (weeks <= 14) return { minutes: 180, ruleId: 'sfspca.bladder' };
  if (weeks <= 16) return { minutes: 210, ruleId: 'sfspca.extend' };
  return { minutes: 240, ruleId: 'sfspca.bladder' };
}

/** "Months plus one hour", for display only. It is a ceiling, not a reminder rhythm. */
export function bladderMaxHours(weeks: number): number {
  return Math.floor(weeks / 4.345) + 1;
}

export function generateWindows(input: {
  birthDate: string;
  routine: Routine;
  dateKey: string;
  now: number;
  params?: Partial<SchedParams>;
}): Window[] {
  const p: SchedParams = { ...DEFAULT_PARAMS, ...input.params };
  const day = localMidnight(input.dateKey);
  const interval = intervalForAge(ageWeeks(input.birthDate, input.now));

  const anchors: Draft[] = [
    { kind: 'wake', start: atTime(day, input.routine.wake), end: atTime(day, input.routine.wake) + p.windowSpanMin * MIN, ruleId: 'timing.wake' },
    ...input.routine.meals.map((meal, i): Omit<Window, 'id'> => {
      const start = atTime(day, meal) + p.mealDelayMin * MIN;
      return { kind: 'meal', start, end: start + p.mealWindowMin * MIN, ruleId: 'timing.mealWindow', meal: i };
    }),
    { kind: 'bed', start: atTime(day, input.routine.bed), end: atTime(day, input.routine.bed) + p.windowSpanMin * MIN, ruleId: 'timing.bed' },
  ];
  anchors.sort((a, b) => a.start - b.start);

  const out: Draft[] = [];
  for (let i = 0; i < anchors.length; i++) {
    const anchor = anchors[i]!;
    out.push(anchor);
    const next = anchors[i + 1];
    if (!next) break;
    for (let t = anchor.start + interval.minutes * MIN; t < next.start - p.minGapMin * MIN; t += interval.minutes * MIN) {
      if (t - anchor.end < p.minGapMin * MIN) continue;
      out.push({ kind: 'interval', start: t, end: t + p.windowSpanMin * MIN, ruleId: interval.ruleId });
    }
  }

  out.sort((a, b) => a.start - b.start);
  const seen: Record<WindowKind, number> = { wake: 0, meal: 0, interval: 0, bed: 0 };
  return out.map((w) => ({ ...w, id: `${input.dateKey}:${w.kind}:${seen[w.kind]++}` }));
}

/** A window stays open for logging until the next one starts, or until this one's span ends for the last. */
export function openUntil(windows: Window[], index: number): number {
  return windows[index + 1]?.start ?? windows[index]!.end;
}

/** Whole minutes until `start`, rounded up; 0 once it has started. */
export function minutesUntil(start: number, now: number): number {
  return Math.max(0, Math.ceil((start - now) / MIN));
}
