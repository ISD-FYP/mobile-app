import {createContext, useContext, useMemo, type ReactNode} from 'react';

import { defaultSettings, type Settings } from '@/domain/schema';

import { updateSettings } from '@/data/actions';
import { StoreKey, useStored } from '@/data/store';
import { translator, type Locale, type Translate } from './strings';

export { translator, type Locale, type Translate } from './strings';

type LocaleContextValue = { locale: Locale; t: Translate; setLocale: (locale: Locale) => void };

const fallback: LocaleContextValue = { locale: defaultSettings.locale, t: translator(defaultSettings.locale), setLocale: () => {} };

const LocaleContext = createContext<LocaleContextValue>(fallback);

/** Reads the interface language from settings and hands `t` to the tree. */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const settings = useStored<Settings>(StoreKey.settings);
  const locale: Locale = settings?.locale ?? defaultSettings.locale;

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, t: translator(locale), setLocale: (next: Locale) => void updateSettings({ locale: next }) }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** `t(key, ...args)` is the string for the current language; `locale` and `setLocale` switch it. */
export function useT(): LocaleContextValue {
  return useContext(LocaleContext);
}
