import { useEffect, useState } from 'react';

import { parseHubToday, type HubToday } from '@/domain/hub';

/**
 * The hub (TODAY-09, the minimal version; `docs/adr/0004`). While it answers, the app asks it for
 * today's data every two seconds and shows device events next to the owner's own entries. When it
 * does not answer, nothing changes: the app keeps running on its own records, as before.
 *
 * Device events are never written to the app's own store. They live in the hub and are read back
 * each time, so the two kinds of record cannot be mixed up (ADR 0003).
 */
export type HubState = { status: 'online'; today: HubToday } | { status: 'offline' };

export const HUB_OFFLINE: HubState = { status: 'offline' };

/** How often the hub is asked while it answers (ms). */
export const POLL_MS = 2000;
/** The wait after one, two, and three failed attempts; the last one then repeats (ms). */
const BACKOFF_MS = [2000, 5000, 15000];
/** A request the hub has not answered by then is given up (ms). */
const TIMEOUT_MS = 2000;

declare const process: { env: Record<string, string | undefined> };

/**
 * Where the hub is. `EXPO_PUBLIC_HUB_URL` wins, for a hub on another machine. On the web the hub is
 * expected on the machine the page came from, port 8787, which also holds for a phone on the Wi-Fi.
 * Native has no page address to go by, so it needs the variable.
 */
export function hubUrl(override: string | undefined, page?: { protocol: string; hostname: string }): string {
  const given = override?.trim();
  if (given) return given.replace(/\/+$/, '');
  return page ? `${page.protocol}//${page.hostname}:8787` : 'http://127.0.0.1:8787';
}

type Options = {
  url: string;
  onChange: (next: HubState) => void;
  /** Injectable for the tests. */
  fetch?: typeof globalThis.fetch;
  pollMs?: number;
  timeoutMs?: number;
};

/**
 * Asks the hub for today's data until the returned function is called. While the hub answers it is
 * asked every `pollMs`; after a failure the waits grow, so a hub that is gone is not hammered.
 * `onChange` hears only about changes: an answer the same as the last one is not reported.
 */
export function startHubPolling({ url, onChange, fetch = globalThis.fetch, pollMs = POLL_MS, timeoutMs = TIMEOUT_MS }: Options): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: AbortController | null = null;
  let failures = 0;
  let reported: HubState | null = null;

  const report = (next: HubState) => {
    if (reported && same(reported, next)) return;
    reported = next;
    onChange(next);
  };

  const failed = () => {
    failures += 1;
    report(HUB_OFFLINE);
  };

  const ask = async () => {
    const controller = new AbortController();
    pending = controller;
    const giveUp = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${url}/api/today`, { signal: controller.signal });
      const today = response.ok ? parseHubToday(await response.json()) : null;
      if (stopped) return;
      if (today) {
        failures = 0;
        report({ status: 'online', today });
      } else {
        failed();
      }
    } catch {
      // Unreachable, too slow, or not valid JSON: all mean the hub is not available right now.
      if (!stopped) failed();
    } finally {
      clearTimeout(giveUp);
      pending = null;
      if (!stopped) timer = setTimeout(() => void ask(), failures ? BACKOFF_MS[Math.min(failures, BACKOFF_MS.length) - 1] : pollMs);
    }
  };

  void ask();
  return () => {
    stopped = true;
    clearTimeout(timer);
    pending?.abort();
  };
}

const same = (a: HubState, b: HubState): boolean => {
  if (a.status !== b.status) return false;
  if (a.status === 'offline' || b.status === 'offline') return true;
  return JSON.stringify(a.today) === JSON.stringify(b.today);
};

/** Is the hub there, and what does it have for today. */export function useHub(): HubState {
  const [state, setState] = useState<HubState>(HUB_OFFLINE);

  useEffect(() => {
    const web = typeof document !== 'undefined';
    const url = hubUrl(process.env.EXPO_PUBLIC_HUB_URL, web ? { protocol: document.location.protocol, hostname: document.location.hostname } : undefined);
    // An answer that has not changed is not reported, so the screen is not redrawn for it.
    let stop = startHubPolling({ url, onChange: setState });
    // Coming back to the page, ask at once instead of waiting for the next round.
    const refocus = () => {
      if (document.visibilityState !== 'visible') return;
      stop();
      stop = startHubPolling({ url, onChange: setState });
    };
    if (web) {
      document.addEventListener('visibilitychange', refocus);
      window.addEventListener('focus', refocus);
    }
    return () => {
      stop();
      if (web) {
        document.removeEventListener('visibilitychange', refocus);
        window.removeEventListener('focus', refocus);
      }
    };
  }, []);

  return state;
}
