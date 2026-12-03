import { describe, expect, it } from 'vitest';

import {
  DogSchema,
  EventSchema,
  ExportEnvelopeSchema,
  RoutineSchema,
  defaultSettings,
  timeOfDay,
  type ExportEnvelope,
} from '@/domain/schema';

const dog = {
  id: 'd-1',
  birthDate: '2026-08-15',
  sizeGroup: 'small',
  vaccineStatus: 'partial',
  neutered: 'no',
  createdAt: '2026-12-03T10:00:00+08:00',
};

describe('DogSchema', () => {
  it('accepts a profile', () => {
    expect(DogSchema.safeParse(dog).success).toBe(true);
  });

  it('lets the name and the arrival date be empty', () => {
    expect(DogSchema.safeParse({ ...dog, name: 'Mochi' }).success).toBe(true);
    expect(DogSchema.safeParse({ ...dog, arrivedOn: '2026-12-20' }).success).toBe(true);
  });

  it('rejects a birth date that is not YYYY-MM-DD', () => {
    expect(DogSchema.safeParse({ ...dog, birthDate: '8/15' }).success).toBe(false);
  });

  it('rejects a size group outside the four it knows', () => {
    expect(DogSchema.safeParse({ ...dog, sizeGroup: 'giant' }).success).toBe(false);
  });
});

describe('RoutineSchema', () => {
  it('accepts one to four meals', () => {
    expect(RoutineSchema.safeParse({ wake: '07:30', bed: '22:30', meals: ['07:30'] }).success).toBe(true);
    expect(RoutineSchema.safeParse({ wake: '07:30', bed: '22:30', meals: ['07:30', '12:00', '18:00', '21:00'] }).success).toBe(true);
  });

  it('rejects five meals and an empty list', () => {
    const five = ['07:00', '10:00', '13:00', '16:00', '19:00'];
    expect(RoutineSchema.safeParse({ wake: '07:30', bed: '22:30', meals: five }).success).toBe(false);
    expect(RoutineSchema.safeParse({ wake: '07:30', bed: '22:30', meals: [] }).success).toBe(false);
  });
});

describe('timeOfDay', () => {
  it('accepts HH:mm and rejects loose or impossible times', () => {
    expect(timeOfDay.safeParse('07:05').success).toBe(true);
    expect(timeOfDay.safeParse('7:05').success).toBe(false);
    expect(timeOfDay.safeParse('24:00').success).toBe(false);
    expect(timeOfDay.safeParse('07:60').success).toBe(false);
  });
});

describe('EventSchema', () => {
  const event = {
    id: 'e-1',
    ts: '2026-12-03T07:41:00+08:00',
    type: 'correct',
    zone: 'on_pad',
    source: 'owner',
    windowId: '2026-12-03:wake',
  };

  it('accepts an owner log', () => {
    expect(EventSchema.safeParse(event).success).toBe(true);
  });

  it('rejects a sensor source until the hub contract is wired (TODAY-09)', () => {
    expect(EventSchema.safeParse({ ...event, source: 'thermal' }).success).toBe(false);
  });

  it('rejects an event type outside the four kinds', () => {
    expect(EventSchema.safeParse({ ...event, type: 'oops' }).success).toBe(false);
  });
});

describe('ExportEnvelopeSchema', () => {
  const envelope: ExportEnvelope = {
    schemaVersion: 1,
    exportedAt: '2026-12-03T12:00:00+08:00',
    data: {
      dog: DogSchema.parse(dog),
      routine: { wake: '07:30', bed: '22:30', meals: ['07:30', '12:30', '18:30'] },
      events: [
        EventSchema.parse({ id: 'e-1', ts: '2026-12-03T07:41:00+08:00', type: 'correct', zone: 'on_pad', source: 'owner' }),
      ],
      planState: {
        stage: 'observe',
        openZones: ['pen'],
        reminderIntervalMin: 60,
        streakDays: 1,
        updatedAt: '2026-12-03T07:41:00+08:00',
      },
      alerts: [],
      journeyProgress: [],
      settings: defaultSettings,
    },
  };

  it('survives a JSON round trip (PROFILE-03)', () => {
    const restored = ExportEnvelopeSchema.parse(JSON.parse(JSON.stringify(envelope)));
    expect(restored).toEqual(envelope);
  });

  it('refuses a file from another schema version', () => {
    expect(ExportEnvelopeSchema.safeParse({ ...envelope, schemaVersion: 2 }).success).toBe(false);
  });
});
