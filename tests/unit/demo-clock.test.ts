import { describe, expect, it } from 'vitest';

import { demoNow, hhmm, startDemoClock } from '@/data/clock';

describe('the demo clock (SHELL-04)', () => {
  const started = new Date(2026, 11, 3, 15, 0).getTime();
  const demo = startDemoClock('07:30', 60, started);

  it('starts at the given time of day today', () => {
    expect(demo.enabled).toBe(true);
    expect(hhmm(demoNow(demo, started))).toBe('07:30');
  });

  it('runs at the given speed', () => {
    // Thirty real seconds at sixty times is thirty virtual minutes.
    expect(hhmm(demoNow(demo, started + 30_000))).toBe('08:00');
    const realTime = startDemoClock('07:30', 1, started);
    expect(demoNow(realTime, started + 5_000) - demoNow(realTime, started)).toBe(5_000);
  });

  it('falls back to real time on a damaged record', () => {
    expect(demoNow({ epoch: 'nope', realStart: 'nope', speed: 60 }, started)).toBe(started);
  });
});
