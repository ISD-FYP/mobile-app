/**
 * Every piece of code that needs the current time takes a Clock instead of calling
 * Date.now() itself. Scheduling, the streak, and reminders all receive one, so the
 * demo clock (SHELL-04) speeds up the whole app and nothing else has to know.
 */

export interface Clock {
  /** Milliseconds since the epoch, like Date.now(). */
  now(): number;
}

export const systemClock: Clock = { now: () => Date.now() };

type DemoOptions = {
  /** Virtual time the clock starts from (ms since the epoch). */
  startAt: number;
  /** How many virtual milliseconds pass per real millisecond. */
  speed: number;
  /** Injectable for tests. */
  realNow?: () => number;
};

/** A clock that runs at `speed` times the real rate from `startAt`. */
export function createDemoClock({ startAt, speed, realNow = () => Date.now() }: DemoOptions): Clock {
  const startedAt = realNow();
  return {
    now: () => startAt + (realNow() - startedAt) * speed,
  };
}

/** "07:30" on a given calendar day, in the device's local time. */
export function atTime(day: Date, hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(day);
  d.setHours(h ?? 0, m ?? 0, 0, 0);
  return d.getTime();
}

/** "HH:mm" for a timestamp in the device's local time. */
export function hhmm(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** "YYYY-MM-DD" for a timestamp in the device's local time. Day boundaries use this. */
export function localDateKey(ts: number): string {
  const d = new Date(ts);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}
