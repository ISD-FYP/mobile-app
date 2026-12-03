import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { defaultSettings, SettingsSchema } from '@/domain/schema';
import { load, save, StoreKey } from '@/data/store';

import { dictionaries, format, type Locale } from './dictionaries';

export { translate, type Locale } from './dictionaries';

type LocaleContextValue = { locale: Locale; setLocale: (locale: Locale) => void };

const LocaleContext = createContext<LocaleContextValue>({ locale: defaultSettings.locale, setLocale: () => {} });

/** Keeps the interface language in settings and hands `t` to the tree. */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultSettings.locale);

  useEffect(() => {
    load(StoreKey.settings, SettingsSchema).then((settings) => {
      if (settings) setLocaleState(settings.locale);
    });
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    void load(StoreKey.settings, SettingsSchema).then((prev) =>
      save(StoreKey.settings, { ...defaultSettings, ...prev, locale: next }, SettingsSchema),
    );
  }, []);

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** `t(key, ...args)` returns the string for the current language. */
export function useT() {
  const { locale, setLocale } = useContext(LocaleContext);
  const t = useCallback((key: keyof (typeof dictionaries)[Locale], ...args: unknown[]) => format(dictionaries[locale][key], args), [locale]);
  return { t, locale, setLocale };
}
