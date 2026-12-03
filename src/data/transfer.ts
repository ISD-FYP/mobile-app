import { Platform } from 'react-native';

import { z } from 'zod';

import {
  AlertSchema,
  DogSchema,
  EventSchema,
  ExportEnvelopeSchema,
  JourneyProgressSchema,
  PlanStateSchema,
  RoutineSchema,
  SettingsSchema,
  type ExportEnvelope,
} from '@/domain/schema';

import { StoreKey, clearAll, load } from './store';

const EventListSchema = z.array(EventSchema);
const AlertListSchema = z.array(AlertSchema);

/** Everything the app holds on this device, as one JSON document (PROFILE-03). */
export async function buildExport(now: number): Promise<ExportEnvelope> {
  const [dog, routine, events, planState, alerts, journeyProgress, settings] = await Promise.all([
    load(StoreKey.dog, DogSchema),
    load(StoreKey.routine, RoutineSchema),
    load(StoreKey.events, EventListSchema),
    load(StoreKey.planState, PlanStateSchema),
    load(StoreKey.alerts, AlertListSchema),
    load(StoreKey.journeyProgress, JourneyProgressSchema),
    load(StoreKey.settings, SettingsSchema),
  ]);
  if (!dog || !routine) throw new Error('There is no profile to export yet.');
  return ExportEnvelopeSchema.parse({
    schemaVersion: 1,
    exportedAt: new Date(now).toISOString(),
    data: {
      dog,
      routine,
      events: events ?? [],
      planState: planState ?? { stage: 'observe', openZones: ['pen'], reminderIntervalMin: 60, streakDays: 0, updatedAt: new Date(now).toISOString() },
      alerts: alerts ?? [],
      journeyProgress: journeyProgress ?? [],
      settings: settings ?? { locale: 'zh-CN', notificationsEnabled: true, setupChecks: [] },
    },
  });
}

/** On the web this downloads a file. Native sharing arrives with PROFILE-03. */
export async function downloadExport(now: number): Promise<'downloaded' | 'unavailable'> {
  const envelope = await buildExport(now);
  if (Platform.OS !== 'web') return 'unavailable';

  const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `puppys-corner-${now}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}

/** Parses and validates an export file. Throws on anything that is not a v1 document. */
export function parseImport(text: string): ExportEnvelope {
  return ExportEnvelopeSchema.parse(JSON.parse(text));
}

/** Erases everything on this device (PROFILE-04). The caller confirms first. */
export function resetAll(): Promise<void> {
  return clearAll();
}
