import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HUB_OFFLINE, hubUrl, POLL_MS, startHubPolling, type HubState } from '@/data/hub';
import { hubEventsOnDay, hubSawAccident, parseHubToday } from '@/domain/hub';

/** An ISO time on 2026-12-05 at a local hour, so the test does not depend on the time zone. */
const local = (hour: number, minute = 0, day = 5) => new Date(2026, 11, day, hour, minute).toISOString();
const dayKey = (day = 5) => new Date(2026, 11, day).toLocaleDateString('en-CA');

const event = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
  id: 'ir-1',
  seq: 3,
  ts: local(13, 1),
  type: 'eliminate_start',
  label: 'unknown',
  zone: 'on_pad',
  conf: 0.9,
  stage: 'confirmed',
  confirmed_by: 'ir_hotspot',
  clip: '',
  source: 'thermal',
  t_end: null,
  src_ts: '13:01:00',
  extra: { rise_k: 4.3 },
  ...over,
});

const payload = (events: unknown[], over: Record<string, unknown> = {}) => ({
  date: '2026-12-05',
  now: local(13, 2),
  events,
  streak: { days: 1, todayRecorded: true, todayAccident: false },
  nextWindow: null,
  ...over,
});

describe('the hub answer (TODAY-09)', () => {
  it('is read, keeping the fields the page uses', () => {
    const today = parseHubToday(payload([event()]));
    expect(today?.streak).toEqual({ days: 1, todayRecorded: true, todayAccident: false });
    expect(today?.events).toEqual([
      {
        id: 'ir-1',
        ts: local(13, 1),
        type: 'eliminate_start',
        label: 'unknown',
        zone: 'on_pad',
        stage: 'confirmed',
        source: 'thermal',
        t_end: null,
      },
    ]);
  });

  it('loses one event it cannot read, not the whole page', () => {
    const today = parseHubToday(payload([event(), { id: 'x1', ts: local(13, 3), type: 'a_kind_added_later', zone: 'on_pad', stage: 'suspect', source: 'camera' }, event({ id: 'x2', ts: 'yesterday' })]));
    expect(today?.events.map((e) => e.id)).toEqual(['ir-1']);
  });

  it('is rejected when it is not from the hub', () => {
    expect(parseHubToday(null)).toBeNull();
    expect(parseHubToday({ error: 'no such path' })).toBeNull();
    expect(parseHubToday(payload([], { streak: 'two days' }))).toBeNull();
  });

  it('keeps the device events of one local day, oldest first', () => {
    const today = parseHubToday(
      payload([
        event({ id: 'b', ts: local(9, 30) }),
        event({ id: 'yesterday', ts: local(9, 30, 4) }),
        event({ id: 'a', ts: local(8, 0) }),
        event({ id: 'mine', ts: local(10, 0), source: 'owner' }),
      ]),
    );
    if (!today) throw new Error('the payload should parse');
    expect(hubEventsOnDay(today, dayKey()).map((e) => e.id)).toEqual(['a', 'b']);
    expect(hubEventsOnDay(today, dayKey(4)).map((e) => e.id)).toEqual(['yesterday']);
  });

  it('counts an accident only when a device confirmed it off the pad', () => {
    const read = (over: Record<string, unknown>) => {
      const one = parseHubToday(payload([event(over)]))?.events[0];
      if (!one) throw new Error('the payload should parse');
      return one;
    };
    expect(hubSawAccident([read({ zone: 'off_pad' })])).toBe(true);
    expect(hubSawAccident([read({ zone: 'off_pad', stage: 'suspect' })])).toBe(false);
    expect(hubSawAccident([read({ zone: 'on_pad' })])).toBe(false);
    expect(hubSawAccident([read({ zone: 'off_pad', type: 'pre_signal' })])).toBe(false);
  });
});

describe('hubUrl', () => {
  it('takes the address from the variable first', () => {
    expect(hubUrl('http://192.168.1.20:9000/', { protocol: 'http:', hostname: 'localhost' })).toBe('http://192.168.1.20:9000');
    expect(hubUrl('  ', { protocol: 'http:', hostname: 'localhost' })).toBe('http://localhost:8787');
  });

  it('expects the hub on the machine the page came from', () => {
    expect(hubUrl(undefined, { protocol: 'http:', hostname: '192.168.1.5' })).toBe('http://192.168.1.5:8787');
  });

  it('falls back to this machine when there is no page address', () => {
    expect(hubUrl(undefined)).toBe('http://127.0.0.1:8787');
  });
});

describe('asking the hub', () => {
  let states: HubState[];
  const onChange = (next: HubState) => states.push(next);
  const last = () => states.at(-1);
  const answer = (body: unknown, ok = true) => async () => ({ ok, json: async () => body });
  const asFetch = (mock: unknown) => mock as unknown as typeof fetch;

  beforeEach(() => {
    vi.useFakeTimers();
    states = [];
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('is online as soon as the hub answers, and asks again every two seconds', async () => {
    const fetchMock = vi.fn(answer(payload([event()])));
    startHubPolling({ url: 'http://hub.test', onChange, fetch: asFetch(fetchMock) });

    await vi.advanceTimersByTimeAsync(0);
    expect(last()).toMatchObject({ status: 'online', today: { events: [{ id: 'ir-1' }] } });
    expect(fetchMock).toHaveBeenCalledWith('http://hub.test/api/today', expect.anything());

    await vi.advanceTimersByTimeAsync(POLL_MS - 1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(states).toHaveLength(1); // The same answer is not a new state
  });

  it('goes offline when the hub stops answering, and asks less and less often', async () => {
    let up = true;
    const fetchMock = vi.fn(async () => {
      if (!up) throw new Error('connection refused');
      return { ok: true, json: async () => payload([]) };
    });
    startHubPolling({ url: 'http://hub.test', onChange, fetch: asFetch(fetchMock) });
    await vi.advanceTimersByTimeAsync(0);
    expect(last()).toMatchObject({ status: 'online' });

    up = false;
    await vi.advanceTimersByTimeAsync(POLL_MS);
    expect(last()).toEqual(HUB_OFFLINE);

    for (const wait of [2000, 5000, 15000, 15000]) {
      const before = fetchMock.mock.calls.length;
      await vi.advanceTimersByTimeAsync(wait - 1);
      expect(fetchMock.mock.calls.length).toBe(before);
      await vi.advanceTimersByTimeAsync(1);
      expect(fetchMock.mock.calls.length).toBe(before + 1);
    }
    expect(states.at(-1)).toEqual(HUB_OFFLINE);
    expect(states).toHaveLength(2); // Online once, offline once: a repeated failure is not news

    // The hub is back: online at the next attempt, and back to asking every two seconds.
    up = true;
    await vi.advanceTimersByTimeAsync(15000);
    expect(last()).toMatchObject({ status: 'online' });
    const before = fetchMock.mock.calls.length;
    await vi.advanceTimersByTimeAsync(POLL_MS);
    expect(fetchMock.mock.calls.length).toBe(before + 1);
  });

  it('treats an answer that is not the hub shape as offline', async () => {
    startHubPolling({ url: 'http://hub.test', onChange, fetch: asFetch(vi.fn(answer({ error: 'no such path' }))) });
    await vi.advanceTimersByTimeAsync(0);
    expect(last()).toEqual(HUB_OFFLINE);
  });

  it('gives up on a hub that does not answer within two seconds', async () => {
    const fetchMock = vi.fn((_url: string, init: RequestInit) => new Promise((_resolve, reject) => init.signal?.addEventListener('abort', () => reject(new Error('too slow')))));
    startHubPolling({ url: 'http://hub.test', onChange, fetch: asFetch(fetchMock) });
    await vi.advanceTimersByTimeAsync(1999);
    expect(states).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(last()).toEqual(HUB_OFFLINE);
  });

  it('stops asking when told to, and abandons the request in flight', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => payload([]) }));
    const stop = startHubPolling({ url: 'http://hub.test', onChange, fetch: asFetch(fetchMock) });
    await vi.advanceTimersByTimeAsync(0);
    stop();

    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const slow = vi.fn((_url: string, init: RequestInit) => new Promise((_resolve, reject) => init.signal?.addEventListener('abort', () => reject(new Error('aborted')))));
    states = [];
    const stopSlow = startHubPolling({ url: 'http://hub.test', onChange, fetch: asFetch(slow) });
    const signal = (slow.mock.calls[0] as unknown as [string, { signal: AbortSignal }])[1].signal;
    stopSlow();
    expect(signal.aborted).toBe(true);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(states).toEqual([]);
  });
});
