import { defaultSettings, type Alert, type Dog, type Event, type JourneyProgress, type PlanState, type Routine, type Settings } from '@/domain/schema';

import { StoreKey, useStored } from './store';

const NO_EVENTS: Event[] = [];
const NO_ALERTS: Alert[] = [];
const NO_PROGRESS: JourneyProgress = [];

/** Every stored document, for screens that read more than one. Values are ready once DataProvider has loaded. */
export function useAppData() {
  const dog = useStored<Dog>(StoreKey.dog);
  const routine = useStored<Routine>(StoreKey.routine);
  const planState = useStored<PlanState>(StoreKey.planState);
  const events = useStored<Event[]>(StoreKey.events) ?? NO_EVENTS;
  const alerts = useStored<Alert[]>(StoreKey.alerts) ?? NO_ALERTS;
  const progress = useStored<JourneyProgress>(StoreKey.journeyProgress) ?? NO_PROGRESS;
  const settings = useStored<Settings>(StoreKey.settings) ?? defaultSettings;
  return { dog, routine, planState, events, alerts, progress, settings };
}
