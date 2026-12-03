import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import type { ZodType } from 'zod';

/**
 * Document store on AsyncStorage: one JSON document per key, validated with zod on the
 * way in and on the way out (ADR 0003). The data is small (one profile, a few hundred
 * events), so there is no SQLite and no query layer.
 */

export const StoreKey = {
  dog: 'dog',
  routine: 'routine',
  events: 'events',
  planState: 'planState',
  alerts: 'alerts',
  journeyProgress: 'journeyProgress',
  settings: 'settings',
  chatThreads: 'chatThreads',
  onboarding: 'onboarding',
} as const;

export type StoreKeyName = (typeof StoreKey)[keyof typeof StoreKey];

const cache = new Map<StoreKeyName, unknown>();
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

/** Reads and validates a document. Bad or missing data returns undefined instead of throwing. */
export async function load<T>(key: StoreKeyName, schema: ZodType<T>): Promise<T | undefined> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return undefined;
    const parsed = schema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      console.warn(`[store] "${key}" failed validation and is ignored`, parsed.error.issues[0]);
      return undefined;
    }
    cache.set(key, parsed.data);
    emit();
    return parsed.data;
  } catch (error) {
    console.warn(`[store] could not read "${key}"`, error);
    return undefined;
  }
}

/** Validates, then writes. Throws when the value does not match the schema. */
export async function save<T>(key: StoreKeyName, value: T, schema: ZodType<T>): Promise<void> {
  const parsed = schema.parse(value);
  cache.set(key, parsed);
  await AsyncStorage.setItem(key, JSON.stringify(parsed));
  emit();
}

export async function remove(key: StoreKeyName): Promise<void> {
  cache.delete(key);
  await AsyncStorage.removeItem(key);
  emit();
}

/** Reset (PROFILE-04). Clears every key the app owns. */
export async function clearAll(): Promise<void> {
  for (const key of Object.values(StoreKey)) cache.delete(key);
  await AsyncStorage.clear();
  emit();
}

/** The last loaded value, synchronously. */
export function peek<T>(key: StoreKeyName): T | undefined {
  return cache.get(key) as T | undefined;
}

/** Re-renders when the key changes after it has been loaded at least once. */
export function useStored<T>(key: StoreKeyName): T | undefined {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => {
        listeners.delete(onChange);
      };
    },
    () => peek<T>(key),
    () => undefined,
  );
}
