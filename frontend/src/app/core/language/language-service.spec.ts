import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { LanguageService } from './language-service';

describe('LanguageService', () => {
  let service: LanguageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {}, nl: {} } })],
    });
    service = TestBed.inject(LanguageService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it.each([
    { stored: null, browser: 'nl', expected: 'nl' },
    { stored: null, browser: 'nl-BE', expected: 'nl' },
    { stored: null, browser: 'en-US', expected: 'en' },
    { stored: null, browser: 'de-DE', expected: 'en' },
    { stored: 'en', browser: 'nl-NL', expected: 'en' },
    { stored: 'nl', browser: 'en-GB', expected: 'nl' },
    { stored: 'xx', browser: 'nl-NL', expected: 'nl' },
  ])(
    'starts in $expected when $stored is stored and the browser uses $browser',
    ({ stored, browser, expected }) => {
      if (stored) {
        localStorage.setItem('language', stored);
      }
      vi.spyOn(navigator, 'language', 'get').mockReturnValue(browser);

      service.initialize();

      expect(service.language()).toBe(expected);
      expect(TestBed.inject(TranslocoService).getActiveLang()).toBe(expected);
      expect(document.documentElement.lang).toBe(expected);
    },
  );

  it('remembers the chosen language', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB');
    service.initialize();

    service.choose('nl');
    service.initialize();

    expect(service.language()).toBe('nl');
  });
});
