import { DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export const LANGUAGES = ['en', 'nl'] as const;
export type Language = (typeof LANGUAGES)[number];

export const FALLBACK_LANGUAGE: Language = 'en';

const STORAGE_KEY = 'language';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly transloco = inject(TranslocoService);
  private readonly document = inject(DOCUMENT);

  private readonly activeLanguage = signal<Language>(FALLBACK_LANGUAGE);
  readonly language = this.activeLanguage.asReadonly();

  initialize(): void {
    const browserLanguage = navigator.language.split('-')[0].toLowerCase();
    const candidates = [localStorage.getItem(STORAGE_KEY), browserLanguage];

    this.activate(candidates.find(isLanguage) ?? FALLBACK_LANGUAGE);
  }

  choose(language: Language): void {
    localStorage.setItem(STORAGE_KEY, language);
    this.activate(language);
  }

  private activate(language: Language): void {
    this.activeLanguage.set(language);
    this.transloco.setActiveLang(language);
    this.document.documentElement.lang = language;
  }
}

function isLanguage(value: string | null): value is Language {
  return LANGUAGES.some((language) => language === value);
}
