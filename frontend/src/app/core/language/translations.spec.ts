import en from '../../../../public/i18n/en.json';
import nl from '../../../../public/i18n/nl.json';
import { FALLBACK_LANGUAGE, Language, LANGUAGES } from './language-service';

const translations: Record<Language, object> = { en, nl };

describe('translations', () => {
  // A missing translation is easy to overlook, because the application then shows the fallback language.
  it.each(LANGUAGES.filter((language) => language !== FALLBACK_LANGUAGE))(
    'has the same keys in %s as in the fallback language',
    (language) => {
      expect(keysOf(translations[language])).toEqual(keysOf(translations[FALLBACK_LANGUAGE]));
    },
  );
});

function keysOf(translation: object, prefix = ''): string[] {
  return Object.entries(translation)
    .flatMap(([key, value]) =>
      typeof value === 'object' ? keysOf(value, `${prefix}${key}.`) : `${prefix}${key}`,
    )
    .sort();
}
