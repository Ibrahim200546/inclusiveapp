import type { Locale } from '../learning/content';

export const localized = (locale: Locale) => (kk: string, ru: string) => locale === 'ru' ? ru : kk;
