import { LanguageCode } from '../types';
import { LOCALES_A } from './localesA';
import { LOCALES_B } from './localesB';
import { TranslationDictionary } from './types';

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  ...LOCALES_A,
  ...LOCALES_B,
} as Record<LanguageCode, TranslationDictionary>;

export function getTranslations(lang: LanguageCode): TranslationDictionary {
  const selected = TRANSLATIONS[lang];
  if (!selected || lang === 'en') return TRANSLATIONS.en;
  return {
    ...TRANSLATIONS.en,
    ...selected,
  };
}
