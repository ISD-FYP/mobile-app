import { z } from 'zod';

import { createEvent } from '@/domain/events';
import { stageAfterAccident, STAGES } from '@/domain/progression';
import {
  AlertSchema,
  defaultSettings,
  DogSchema,
  EventSchema,
  initialPlan,
  JourneyProgressSchema,
  OnboardingDraftSchema,
  PlanStateSchema,
  RoutineSchema,
  SettingsSchema,
  type Dog,
  type EventType,
  type OnboardingDraft,
  type Routine,
  type Settings,
  type Stage,
} from '@/domain/schema';
import { TEAM_PARAMS } from '@/domain/scheduling/rules';

import { load, peek, remove, save, StoreKey } from './store';

/**
 * Everything that writes to the device. Screens call these; they never touch the store directly.
 */

const EventListSchema = z.array(EventSchema);
const AlertListSchema = z.array(AlertSchema);

const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();

/** Creates the profile, or replaces it when edited (PROFILE-01, PROFILE-02). */
export async function saveProfile(input: { dog: Dog; routine: Routine; now: number }): Promise<void> {
  await save(StoreKey.dog, input.dog, DogSchema);
  await save(StoreKey.routine, input.routine, RoutineSchema);
  if (!peek(StoreKey.planState)) await save(StoreKey.planState, initialPlan(input.now), PlanStateSchema);
}

/** Adds one log entry. An accident while an area is open steps the stage back and starts the wait. */
export async function logEntry(input: { now: number; type: EventType; windowId?: string; note?: string }): Promise<void> {
  const events = (await load(StoreKey.events, EventListSchema)) ?? [];
  await save(StoreKey.events, [...events, createEvent(input)], EventListSchema);

  if (input.type !== 'accident') return;
  const plan = await load(StoreKey.planState, PlanStateSchema);
  const back = plan ? stageAfterAccident(plan.stage) : null;
  if (!plan || !back) return;
  const next = { ...plan, stage: back, waitUntil: iso(input.now + TEAM_PARAMS.downgradeWaitDays * DAY), updatedAt: iso(input.now) };
  await save(StoreKey.planState, next, PlanStateSchema);
}

export async function deleteEvent(id: string): Promise<void> {
  const events = (await load(StoreKey.events, EventListSchema)) ?? [];
  await save(StoreKey.events, events.filter((e) => e.id !== id), EventListSchema);
}

/** Remembers that a window already showed its banner, so it shows once (TODAY-05). */
export async function markAlerted(input: { id: string; windowId: string; now: number }): Promise<void> {
  const alerts = (await load(StoreKey.alerts, AlertListSchema)) ?? [];
  const alert = { id: input.id, windowId: input.windowId, channel: 'in_app' as const, sentAt: iso(input.now) };
  await save(StoreKey.alerts, [...alerts, alert], AlertListSchema);
}

/** The owner accepted an upgrade proposal, or moved the stage by hand. Clears any wait. */
export async function setStage(stage: Stage, now: number): Promise<void> {
  const plan = (await load(StoreKey.planState, PlanStateSchema)) ?? initialPlan(now);
  const open = STAGES.indexOf(stage) >= STAGES.indexOf('expand') ? ['pen', 'room-1'] : ['pen'];
  await save(StoreKey.planState, { ...plan, stage, openZones: open, updatedAt: iso(now) }, PlanStateSchema);
}

export async function markLesson(cardId: string, done: boolean, now: number): Promise<void> {
  const progress = (await load(StoreKey.journeyProgress, JourneyProgressSchema)) ?? [];
  const rest = progress.filter((p) => p.cardId !== cardId);
  await save(StoreKey.journeyProgress, done ? [...rest, { cardId, status: 'done' as const, at: iso(now) }] : rest, JourneyProgressSchema);
}

export async function updateSettings(patch: Partial<Settings>): Promise<void> {
  const current = (await load(StoreKey.settings, SettingsSchema)) ?? defaultSettings;
  await save(StoreKey.settings, { ...current, ...patch }, SettingsSchema);
}

export async function toggleSetupCheck(id: string): Promise<void> {
  const current = (await load(StoreKey.settings, SettingsSchema)) ?? defaultSettings;
  const has = current.setupChecks.includes(id);
  await save(StoreKey.settings, { ...current, setupChecks: has ? current.setupChecks.filter((c) => c !== id) : [...current.setupChecks, id] }, SettingsSchema);
}

export async function saveDraft(draft: OnboardingDraft): Promise<void> {
  await save(StoreKey.onboarding, draft, OnboardingDraftSchema);
}

export async function clearDraft(): Promise<void> {
  await remove(StoreKey.onboarding);
}
