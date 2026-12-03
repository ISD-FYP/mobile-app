import type { Event, EventType } from './schema';

let counter = 0;

/** A new owner log. Until the hub is connected every event comes from the owner. */
export function createEvent(input: { now: number; type: EventType; windowId?: string; note?: string }): Event {
  counter = (counter + 1) % 1296;
  const zone = input.type === 'correct' ? 'on_pad' : input.type === 'accident' ? 'off_pad' : 'unknown';
  const event: Event = {
    id: `${input.now.toString(36)}-${counter.toString(36).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6)}`,
    ts: new Date(input.now).toISOString(),
    type: input.type,
    zone,
    source: 'owner',
  };
  if (input.windowId) event.windowId = input.windowId;
  if (input.note) event.note = input.note;
  return event;
}

export const EVENT_TYPES: EventType[] = ['correct', 'accident', 'no_go', 'skipped'];

/** The three results a trip can have; the quick actions use the same set. */
export const LOG_TYPES: EventType[] = ['correct', 'accident', 'no_go'];
