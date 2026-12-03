import { describe, expect, it } from 'vitest';

import { atTime, localDateKey, localMidnight } from '@/data/clock';
import { arrivalDay, effectiveStage, proposalFor, stageAfterAccident, waitingAfterAccident } from '@/domain/progression';
import { initialPlan, type Dog, type PlanState } from '@/domain/schema';

const DAY = 86_400_000;
const now = atTime(localMidnight('2026-12-03'), '09:00');
const ago = (days: number) => localDateKey(now - days * DAY);

const dog = (arrivedOn?: string): Dog => ({
  id: 'd',
  birthDate: ago(16 * 7),
  sizeGroup: 'small',
  vaccineStatus: 'partial',
  neutered: 'no',
  ...(arrivedOn ? { arrivedOn } : {}),
  createdAt: new Date(now).toISOString(),
});
const plan = (stage: PlanState['stage'], waitUntil?: string): PlanState => ({ ...initialPlan(now), stage, ...(waitUntil ? { waitUntil } : {}) });

describe('arrivalDay', () => {
  it('is 1 on the day the puppy arrives and counts calendar days after that', () => {
    expect(arrivalDay(dog(ago(0)), now)).toBe(1);
    expect(arrivalDay(dog(ago(3)), now)).toBe(4);
  });

  it('is null before arrival', () => {
    expect(arrivalDay(dog(), now)).toBeNull();
  });
});

describe('effectiveStage', () => {
  it('is preparation until the puppy arrives', () => {
    expect(effectiveStage(plan('observe'), dog(), now)).toBe('preparation');
  });

  it('is observe on days 1 to 3, then establish from day 4 (JOURNEY-03)', () => {
    expect(effectiveStage(plan('observe'), dog(ago(0)), now)).toBe('observe');
    expect(effectiveStage(plan('observe'), dog(ago(2)), now)).toBe('observe');
    expect(effectiveStage(plan('observe'), dog(ago(3)), now)).toBe('establish');
  });

  it('keeps a stage the owner confirmed', () => {
    expect(effectiveStage(plan('expand'), dog(ago(20)), now)).toBe('expand');
    expect(effectiveStage(plan('consolidate'), dog(ago(40)), now)).toBe('consolidate');
  });
});

describe('upgrades and downgrades', () => {
  it('offers expansion after 14 clean days in establishment', () => {
    expect(proposalFor('establish', 13, plan('establish'), now)).toBeNull();
    expect(proposalFor('establish', 14, plan('establish'), now)).toBe('expand');
  });

  it('offers consolidation next, and nothing once there', () => {
    expect(proposalFor('expand', 14, plan('expand'), now)).toBe('consolidate');
    expect(proposalFor('consolidate', 14, plan('consolidate'), now)).toBeNull();
  });

  it('does not offer anything during observation, even with a streak', () => {
    expect(proposalFor('observe', 14, plan('observe'), now)).toBeNull();
  });

  it('stays quiet for 14 days after an accident', () => {
    const wait = new Date(now + 13 * DAY).toISOString();
    expect(proposalFor('establish', 20, plan('establish', wait), now)).toBeNull();
    expect(waitingAfterAccident(plan('establish', wait), now)).toBe(true);
    const over = new Date(now - 1000).toISOString();
    expect(proposalFor('establish', 20, plan('establish', over), now)).toBe('expand');
    expect(waitingAfterAccident(plan('establish', over), now)).toBe(false);
  });

  it('steps back one stage on an accident, and no further than establishment', () => {
    expect(stageAfterAccident('expand')).toBe('establish');
    expect(stageAfterAccident('consolidate')).toBe('expand');
    expect(stageAfterAccident('establish')).toBeNull();
  });
});
