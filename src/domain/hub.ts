import { z } from 'zod';

import { localDateKey } from '@/data/clock';

/**
 * The shape of `GET /api/today` from the hub (hub repo, `docs/api.md`). Only the fields the Today
 * page reads are listed; the rest of the wire format is ignored. The event contract itself is
 * Husky's (vision repo `CLAUDE.md`). This file follows it and does not extend it.
 */
export const HubEventSchema = z.object({
  id: z.string().min(1),
  /** Stamped by the hub when the event arrived, with its offset (ADR 0003). */
  ts: z.string().datetime({ offset: true }),
  type: z.enum(['pre_signal', 'eliminate_start', 'eliminate_end']),
  label: z.enum(['urine', 'feces', 'unknown']),
  zone: z.enum(['on_pad', 'off_pad', 'unknown']),
  stage: z.enum(['suspect', 'confirmed']),
  source: z.enum(['thermal', 'camera', 'scale', 'feeder', 'owner']),
  t_end: z.string().datetime({ offset: true }).nullish(),
});

export const HubStreakSchema = z.object({
  days: z.number().int().nonnegative(),
  todayRecorded: z.boolean(),
  todayAccident: z.boolean(),
});

export const HubTodaySchema = z.object({
  date: z.string(),
  now: z.string(),
  events: z.array(z.unknown()),
  streak: HubStreakSchema,
});

export type HubEvent = z.infer<typeof HubEventSchema>;
export type HubToday = Omit<z.infer<typeof HubTodaySchema>, 'events'> & { events: HubEvent[] };

/**
 * Reads the answer to `GET /api/today`. An event the app cannot read is left out on its own, so a
 * new value on the hub cannot blank the page; a payload the app cannot read at all is rejected.
 */
export function parseHubToday(raw: unknown): HubToday | null {
  const payload = HubTodaySchema.safeParse(raw);
  if (!payload.success) return null;
  const events: HubEvent[] = [];
  for (const item of payload.data.events) {
    const event = HubEventSchema.safeParse(item);
    if (event.success) events.push(event.data);
  }
  return { ...payload.data, events };
}

/** Device events received on one local day, oldest first. The owner's own entries are kept apart. */
export function hubEventsOnDay(today: HubToday, dayKey: string): HubEvent[] {
  return today.events
    .filter((e) => e.source !== 'owner' && localDateKey(Date.parse(e.ts)) === dayKey)
    .sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));
}

/** A suspect event: the device saw something, but nothing has confirmed it yet. */
export const isSuspect = (event: HubEvent): boolean => event.stage !== 'confirmed';

/**
 * A device that confirms an elimination off the pad is the same fact as an accident the owner
 * logged, so the accident card appears for it too (JOURNEY-04). A suspect event is not enough.
 */
export function hubSawAccident(events: HubEvent[]): boolean {
  return events.some((e) => e.type === 'eliminate_start' && e.stage === 'confirmed' && e.zone === 'off_pad');
}

/**
 * The device streak card is not shown for the 12-17 demo (the user decided on 2026-12-05): the rule
 * behind its number is still a proposal. The hub keeps computing the streak and the app keeps
 * reading it; turning this on shows the card again, unchanged.
 */
export const SHOW_DEVICE_STREAK = false;
