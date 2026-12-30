import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import en from '../../../../../public/i18n/en.json';
import { Register } from './register';
import { PASSWORD_REQUIREMENTS } from './register-validators';

const URL = '/api/users/register';
const EMAIL_CHECK_URL = '/api/users/is-email-in-use';
const errors = en.errors.users;
const validInput = {
  firstName: 'Sanne',
  email: 'sanne@example.com',
  password: 'Correct-horse-1',
  repeatedPassword: 'Correct-horse-1',
};
type Field = keyof typeof validInput;

describe('Register', () => {
  let fixture: ComponentFixture<Register>;
  let page: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        MatIconTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Register);
    page = fixture.nativeElement;
    document.body.append(page);
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
    page.remove();
  });

  it('shows an error only after the visitor leaves the field', async () => {
    await enter('email', 'sanne@example');
    expect(shownErrors()).toEqual([]);

    await leave('email');
    expect(shownErrors()).toEqual([errors.email_invalid]);
  });

  it('enables the button only when all input is valid', async () => {
    const fields = Object.keys(validInput) as Field[];

    for (const field of fields) {
      expect(isButtonEnabled()).toBe(false);
      await enter(field, validInput[field]);
    }
    expect(isButtonEnabled()).toBe(true);

    await enter('password', 'Correct-horse-2');
    expect(isButtonEnabled()).toBe(false);
  });

  it.each([
    { field: 'firstName', value: '  ', error: errors.first_name_required },
    { field: 'firstName', value: 'x'.repeat(51), error: errors.first_name_too_long },
    { field: 'email', value: `${'x'.repeat(250)}@a.nl`, error: errors.email_invalid },
    { field: 'password', value: 'correct-horse-1', error: errors.password_invalid },
    { field: 'password', value: 'Aa1-'.padEnd(129, 'x'), error: errors.password_too_long },
    { field: 'repeatedPassword', value: 'Correct-horse-2', error: errors.passwords_do_not_match },
  ] as const)('rejects "$value" as $field', async ({ field, value, error }) => {
    await enterAll({ ...validInput, [field]: value });
    await leave(field);
    await submit();

    expect(shownErrors()).toEqual([error]);
  });

  it('compares the passwords again when the first one changes', async () => {
    await enterAll(validInput);
    await leave('repeatedPassword');
    await enter('password', 'Correct-horse-2');

    expect(shownErrors()).toEqual([errors.passwords_do_not_match]);
  });

  it('sends the input with the active language and shows a confirmation', async () => {
    await enterAll(validInput);
    await submit();

    const request = http.expectOne(URL);
    expect(request.request.body).toEqual({
      firstName: 'Sanne',
      email: 'sanne@example.com',
      password: 'Correct-horse-1',
      language: 'en',
    });
    await respond(request, 201, '');

    expect(page.querySelector('h1')?.textContent).toContain('Registration complete');
    expect(page.querySelector('.subtitle')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'You can now log in with sanne@example.com.',
    );
    expect(page.querySelector('form')).toBeNull();
  });

  it('does not send a second request while the first is in progress', async () => {
    await enterAll(validInput);
    await submit();
    await submit();

    http.expectOne(URL);
  });

  it('shows that an email address is in use after the visitor leaves the field', async () => {
    await enterAll({ ...validInput, email: ' sanne@example.com ' });
    const request = await vi.waitFor(() => http.expectOne(EMAIL_CHECK_URL));
    expect(request.request.body).toEqual({ email: 'sanne@example.com' });
    await respond(request, 200, 'true');
    expect(shownErrors()).toEqual([]);

    await leave('email');
    expect(shownErrors()).toEqual([errors.email_in_use]);
    expect(isButtonEnabled()).toBe(false);
  });

  it('can still be submitted when the email address cannot be checked', async () => {
    await enterAll(validInput);
    await respond(await vi.waitFor(() => http.expectOne(EMAIL_CHECK_URL)), 504, '');
    await leave('email');

    expect(shownErrors()).toEqual([]);
    expect(isButtonEnabled()).toBe(true);
  });

  it('shows an error from the backend at its field and keeps the input', async () => {
    await enterAll(validInput);
    await submit();
    await respond(http.expectOne(URL), 409, '{"errorCodes":["users.email_in_use"]}');

    expect(shownErrors()).toEqual([errors.email_in_use]);
    expect(document.activeElement).toBe(input('email'));
    expect(currentInput()).toEqual(validInput);

    await enter('email', 'other@example.com');
    expect(shownErrors()).toEqual([]);
  });

  it.each([
    { body: '{"errorCodes":["server.unexpected_error"]}', status: 500 },
    { body: '', status: 504 },
  ])(
    'shows a general message and clears only the passwords for status $status',
    async (failure) => {
      await enterAll(validInput);
      await submit();
      await respond(http.expectOne(URL), failure.status, failure.body);

      expect(page.querySelector('[role=alert]')?.textContent).toBe(en.users.register.failed);
      expect(shownErrors()).toEqual([]);
      expect(currentInput()).toEqual({ ...validInput, password: '', repeatedPassword: '' });
    },
  );

  function input(field: Field): HTMLInputElement {
    return page.querySelector(`#${field}`)!;
  }

  function button(): HTMLButtonElement {
    return page.querySelector('form > button')!;
  }

  function isButtonEnabled(): boolean {
    return !button().disabled;
  }

  async function enter(field: Field, value: string): Promise<void> {
    input(field).value = value;
    input(field).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function enterAll(values: Record<Field, string>): Promise<void> {
    for (const field of Object.keys(values) as Field[]) {
      await enter(field, values[field]);
    }
  }

  async function leave(field: Field): Promise<void> {
    input(field).dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  }

  async function submit(): Promise<void> {
    button().click();
    await fixture.whenStable();
  }

  async function respond(request: TestRequest, status: number, body: string): Promise<void> {
    request.flush(body, { status, statusText: `Status ${status}` });
    // The generated client passes the response on through promises, which finish before the next task.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  function currentInput(): Record<Field, string> {
    return {
      firstName: input('firstName').value,
      email: input('email').value,
      password: input('password').value,
      repeatedPassword: input('repeatedPassword').value,
    };
  }

  function shownErrors(): (string | undefined)[] {
    return [...page.querySelectorAll('mat-error')].map((error) => error.textContent?.trim());
  }
});

describe('PASSWORD_REQUIREMENTS', () => {
  it.each([
    { password: 'Correct-horse-1', missing: [] },
    { password: 'Aa1-5678901', missing: ['length'] },
    { password: 'Aa1-'.padEnd(12, 'x'), missing: [] },
    { password: 'correct-horse-1', missing: ['uppercase'] },
    { password: 'CORRECT-HORSE-1', missing: ['lowercase'] },
    { password: 'Correct-horse-x', missing: ['digit'] },
    { password: 'Correcthorse1', missing: ['symbol'] },
  ])('misses $missing for "$password"', ({ password, missing }) => {
    const unmet = PASSWORD_REQUIREMENTS.filter(({ isMet }) => !isMet(password));

    expect(unmet.map(({ key }) => key)).toEqual(missing);
  });
});
