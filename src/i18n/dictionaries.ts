import type { Settings } from '@/domain/schema';

import en from './en';
import zhCN from './zh-CN';
import type { Dict, Message, TKey } from './zh-CN';

export type Locale = Settings['locale'];
export type { Dict, TKey, Message };

export const dictionaries: Record<Locale, Dict> = { 'zh-CN': zhCN, en };

/** Formats a dictionary entry: plain strings pass through, functions take the arguments. */
export function format(message: Message, args: readonly unknown[]): string {
  return typeof message === 'function' ? (message as (...a: readonly unknown[]) => string)(...args) : message;
}

/** The string for `key` in `locale`. Pure, so code outside React and the unit tests can use it. */
export function translate(locale: Locale, key: TKey, ...args: unknown[]): string {
  return format(dictionaries[locale][key], args);
}
