import { z } from 'zod';

/**
 * Zod schemas for everything stored on the device. Field names follow the hub contract
 * in Corgi's draft 1.4 (docs/adr/0003), so a later sync does not have to rename them.
 */

export const sizeGroups = ['toy', 'small', 'medium', 'large'] as const;
export const vaccineStatuses = ['none', 'partial', 'complete'] as const;
export const neuterStates = ['yes', 'no', 'unknown'] as const;
export const stages = ['preparation', 'observe', 'establish', 'expand', 'consolidate'] as const;
export const eventTypes = ['correct', 'accident', 'no_go', 'skipped'] as const;
export const zones = ['on_pad', 'off_pad', 'unknown'] as const;

/** Wall-clock time "HH:mm" in the device's local time. */
export const timeOfDay = z
  .string()
  .regex(/^\d{2}:\d{2}$/)
  .refine((value) => {
    const [hours, minutes] = value.split(':').map(Number);
    return (hours ?? -1) < 24 && (minutes ?? -1) < 60;
  }, 'expected a valid HH:mm');
/** Calendar date "YYYY-MM-DD". */
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
/** ISO 8601 timestamp with a zone. */
export const timestamp = z.string().datetime({ offset: true });

export const DogSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().max(40).optional(),
  birthDate: isoDate,
  sizeGroup: z.enum(sizeGroups),
  vaccineStatus: z.enum(vaccineStatuses),
  neutered: z.enum(neuterStates),
  /** Empty while the puppy has not arrived yet. */
  arrivedOn: isoDate.optional(),
  createdAt: timestamp,
});

/** The hub's Dog has no routine; the contract needs this added before a sync (ADR 0003). */
export const RoutineSchema = z.object({
  wake: timeOfDay,
  bed: timeOfDay,
  meals: z.array(timeOfDay).min(1).max(4),
});

export const EventSchema = z.object({
  id: z.string().min(1),
  ts: timestamp,
  type: z.enum(eventTypes),
  zone: z.enum(zones),
  /** Owner logs are the only source until the hub is connected. */
  source: z.literal('owner'),
  /** The time window this entry answers, deterministic per day and kind. */
  windowId: z.string().optional(),
  note: z.string().max(200).optional(),
  corrected: z.boolean().optional(),
});

export const PlanStateSchema = z.object({
  stage: z.enum(stages),
  openZones: z.array(z.string()),
  reminderIntervalMin: z.number().int().positive(),
  streakDays: z.number().int().nonnegative(),
  /** A downgrade sets this: no new upgrade proposal before this timestamp. */
  waitUntil: timestamp.optional(),
  updatedAt: timestamp,
});

export const AlertSchema = z.object({
  id: z.string().min(1),
  windowId: z.string(),
  channel: z.enum(['in_app', 'system']),
  sentAt: timestamp,
  respondedAt: timestamp.optional(),
});

export const JourneyProgressSchema = z.array(
  z.object({
    cardId: z.string().min(1),
    status: z.enum(['available', 'done', 'skipped']),
    at: timestamp.optional(),
  }),
);

export const DemoClockSchema = z.object({
  enabled: z.boolean(),
  /** Virtual time of day the clock was (re)started from, "HH:mm". Shown in the demo tag. */
  startAt: timeOfDay,
  /** Virtual milliseconds per real millisecond. */
  speed: z.number().positive().max(1000),
  /** Virtual time at (re)start. */
  epoch: timestamp,
  /** Real time at (re)start. */
  realStart: timestamp,
});

export const SettingsSchema = z.object({
  locale: z.enum(['zh-CN', 'en']),
  notificationsEnabled: z.boolean(),
  /** Ids of setup items the owner has ticked (SETUP-01). */
  setupChecks: z.array(z.string()).default([]),
  demoClock: DemoClockSchema.optional(),
});

/** Answers given so far in onboarding, so leaving and coming back resumes where the owner stopped. */
export const OnboardingDraftSchema = z.object({
  step: z.number().int().nonnegative().optional(),
  name: z.string().trim().max(40).optional(),
  weeks: z.number().int().min(4).max(104).optional(),
  sizeGroup: z.enum(sizeGroups).optional(),
  vaccineStatus: z.enum(vaccineStatuses).optional(),
  neutered: z.enum(neuterStates).optional(),
  arrival: z.enum(['today', 'days', 'notYet']).optional(),
  daysAtHome: z.number().int().min(0).max(365).optional(),
  wake: timeOfDay.optional(),
  bed: timeOfDay.optional(),
  meals: z.array(timeOfDay).min(1).max(4).optional(),
});

/** The export file: one JSON with a schema version, so an import can migrate (PROFILE-03). */
export const ExportEnvelopeSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: timestamp,
  data: z.object({
    dog: DogSchema,
    routine: RoutineSchema,
    events: z.array(EventSchema),
    planState: PlanStateSchema,
    alerts: z.array(AlertSchema),
    journeyProgress: JourneyProgressSchema,
    settings: SettingsSchema,
  }),
});

export type Dog = z.infer<typeof DogSchema>;
export type Routine = z.infer<typeof RoutineSchema>;
export type Event = z.infer<typeof EventSchema>;
export type EventType = Event['type'];
export type PlanState = z.infer<typeof PlanStateSchema>;
export type Stage = PlanState['stage'];
export type Alert = z.infer<typeof AlertSchema>;
export type JourneyProgress = z.infer<typeof JourneyProgressSchema>;
export type Settings = z.infer<typeof SettingsSchema>;
export type OnboardingDraft = z.infer<typeof OnboardingDraftSchema>;
export type DemoClock = z.infer<typeof DemoClockSchema>;
export type ExportEnvelope = z.infer<typeof ExportEnvelopeSchema>;

export const defaultSettings: Settings = { locale: 'zh-CN', notificationsEnabled: true, setupChecks: [] };

export function initialPlan(now: number): PlanState {
  return { stage: 'observe', openZones: ['pen'], reminderIntervalMin: 60, streakDays: 0, updatedAt: new Date(now).toISOString() };
}
