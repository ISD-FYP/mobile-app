import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import type { Settings } from '@/domain/schema';

import { demoNow } from './clock';
import { StoreKey, useStored } from './store';

/**
 * Every piece of code that needs the current time takes it from here (SHELL-04). With the demo
 * clock off it is the system time, ticking once a second. With it on, time runs at the demo speed
 * from the moment the demo was started, and nothing else has to know.
 */
const NowContext = createContext<{ now: number; demo: boolean }>({ now: 0, demo: false });

export function ClockProvider({ children }: { children: ReactNode }) {
  const settings = useStored<Settings>(StoreKey.settings);
  const demo = settings?.demoClock?.enabled ? settings.demoClock : null;
  const demoOn = Boolean(demo);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const tick = () => setNow(demo ? demoNow(demo, Date.now()) : Date.now());
    tick();
    const id = setInterval(tick, demoOn ? 250 : 1000);
    return () => clearInterval(id);
  }, [demo, demoOn]);

  return <NowContext.Provider value={{ now, demo: demoOn }}>{children}</NowContext.Provider>;
}

/** Milliseconds since the epoch, re-rendering on each tick. */
export function useNow(): number {
  return useContext(NowContext).now;
}
