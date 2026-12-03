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

/** Local midnight of a "YYYY-MM-DD" key. */
export function localMidnight(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** "YYYY-MM-DD" for a timestamp in the device's local time. Day boundaries use this. */
export function localDateKey(ts: number): string {
  const d = new Date(ts);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

/**
 * The demo clock (SHELL-04). It was started at virtual time `epoch`, and real time has moved
 * forward since `realStart`; virtual time is that much times `speed`.
 */
export function demoNow(demo: { epoch: string; realStart: string; speed: number }, realNow: number = Date.now()): number {
  const epoch = Date.parse(demo.epoch);
  const realStart = Date.parse(demo.realStart);
  if (Number.isNaN(epoch) || Number.isNaN(realStart)) return realNow;
  return epoch + (realNow - realStart) * demo.speed;
}

/** Starts a demo clock: virtual time begins at `startAt` on the current local day. */
export function startDemoClock(startAt: string, speed: number, realNow: number = Date.now()): { enabled: true; startAt: string; speed: number; epoch: string; realStart: string } {
  const today = new Date(realNow);
  today.setHours(0, 0, 0, 0);
  const epoch = atTime(today, startAt);
  return { enabled: true, startAt, speed, epoch: new Date(epoch).toISOString(), realStart: new Date(realNow).toISOString() };
}
