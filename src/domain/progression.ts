/**
 * Stage progression (JOURNEY-03). Observation and establishment follow the calendar; expansion
 * and consolidation are proposals the owner confirms; an accident steps the stage back.
 */
import { localDateKey, localMidnight } from '@/data/clock';

import type { Dog, PlanState, Stage } from './schema';
import { TEAM_PARAMS } from './scheduling/rules';

export const STAGES: Stage[] = ['preparation', 'observe', 'establish', 'expand', 'consolidate'];

export type Proposal = 'expand' | 'consolidate';

const stageIndex = (s: Stage) => STAGES.indexOf(s);

/** 1-based day number since the puppy arrived. Null before arrival or when the date is in the future. */
export function arrivalDay(dog: Dog, now: number): number | null {
  if (!dog.arrivedOn) return null;
  const arrived = localMidnight(dog.arrivedOn).getTime();
  const today = localMidnight(localDateKey(now)).getTime();
  const day = Math.round((today - arrived) / 86_400_000) + 1;
  return day >= 1 ? day : null;
}

/** The stage the app shows. The calendar drives the first two; the stored stage drives the rest. */
export function effectiveStage(plan: PlanState, dog: Dog, now: number): Stage {
  const day = arrivalDay(dog, now);
  if (day === null) return 'preparation';
  if (plan.stage === 'preparation' || plan.stage === 'observe') return day >= TEAM_PARAMS.establishFromDay ? 'establish' : 'observe';
  return plan.stage;
}

/** An accident steps back one stage and starts the waiting period. Null when there is nowhere lower to go. */
export function stageAfterAccident(stage: Stage): Stage | null {
  return stage === 'expand' ? 'establish' : stage === 'consolidate' ? 'expand' : null;
}

/** What the owner may be offered right now, or null. */
export function proposalFor(stage: Stage, streakDays: number, plan: PlanState, now: number): Proposal | null {
  if (plan.waitUntil && Date.parse(plan.waitUntil) > now) return null;
  if (streakDays < TEAM_PARAMS.upgradeStreakDays) return null;
  if (stage === 'establish') return 'expand';
  if (stage === 'expand') return 'consolidate';
  return null;
}

/** True while a downgrade's waiting period is still running. */
export function waitingAfterAccident(plan: PlanState, now: number): boolean {
  return Boolean(plan.waitUntil) && Date.parse(plan.waitUntil ?? '') > now;
}

export function nextStage(stage: Stage): Stage | null {
  return STAGES[stageIndex(stage) + 1] ?? null;
}

export function previousStage(stage: Stage): Stage | null {
  return STAGES[stageIndex(stage) - 1] ?? null;
}
