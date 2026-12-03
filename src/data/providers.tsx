import { useEffect, useState, type ReactNode } from 'react';

import {
  AlertSchema,
  DogSchema,
  EventSchema,
  JourneyProgressSchema,
  OnboardingDraftSchema,
  PlanStateSchema,
  RoutineSchema,
  SettingsSchema,
} from '@/domain/schema';
import { z } from 'zod';

import { load, StoreKey } from './store';

const EventsSchema = z.array(EventSchema);
const AlertsSchema = z.array(AlertSchema);

/**
 * Reads every stored document once before the first screen renders, so `useStored` has a value
 * synchronously everywhere. The splash screen stays up until this is done.
 */
export function DataProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([
      load(StoreKey.dog, DogSchema),
      load(StoreKey.routine, RoutineSchema),
      load(StoreKey.events, EventsSchema),
      load(StoreKey.planState, PlanStateSchema),
      load(StoreKey.alerts, AlertsSchema),
      load(StoreKey.journeyProgress, JourneyProgressSchema),
      load(StoreKey.settings, SettingsSchema),
      load(StoreKey.onboarding, OnboardingDraftSchema),
    ]).then(() => setReady(true));
  }, []);

  return ready ? <>{children}</> : null;
}
