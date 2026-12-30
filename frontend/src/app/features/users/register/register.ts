import { HttpClient } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  FieldTree,
  form,
  FormField,
  FormRoot,
  readonly,
  validate,
  validateAsync,
  ValidationError,
} from '@angular/forms/signals';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import { ApiConfiguration } from '../../../core/api/api-configuration';
import { isEmailInUse } from '../../../core/api/functions';
import { UsersService } from '../../../core/api/services';
import { errorCodesOf } from '../../../core/errors/error-codes';
import { LanguageService } from '../../../core/language/language-service';
import {
  PASSWORD_REQUIREMENTS,
  validateEmail,
  validateFirstName,
  validatePassword,
} from './register-validators';

const EMAIL_CHECK_DELAY = 300;

@Component({
  imports: [
    FormField,
    FormRoot,
    MatButton,
    MatFormFieldModule,
    MatIcon,
    MatIconButton,
    MatInput,
    MatProgressSpinner,
    TranslocoDirective,
    TranslocoPipe,
  ],
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrl: './register.scss',
  host: { '[class.completed]': 'registeredEmail()' },
})
export class Register {
  private readonly http = inject(HttpClient);
  private readonly apiConfiguration = inject(ApiConfiguration);
  private readonly usersService = inject(UsersService);
  private readonly languageService = inject(LanguageService);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly registeredEmail = signal<string | null>(null);

  private readonly input = signal({ firstName: '', email: '', password: '', repeatedPassword: '' });
  protected readonly form = form(
    this.input,
    (path) => {
      validate(path.firstName, validateFirstName);
      validate(path.email, validateEmail);
      validateAsync(path.email, {
        // After registering, the visitor's own address is in use.
        when: () => this.registeredEmail() === null,
        params: ({ value }) => value().trim(),
        debounce: EMAIL_CHECK_DELAY,
        factory: (email) =>
          rxResource({
            params: email,
            stream: ({ params }) =>
              isEmailInUse(this.http, this.apiConfiguration.rootUrl, { body: { email: params } }),
          }),
        onSuccess: ({ body: inUse }) => (inUse ? { kind: 'users.email_in_use' } : null),
        // Registering checks the email address again, and shows a message when the backend is unreachable.
        onError: () => null,
      });
      validate(path.password, validatePassword);
      validate(path.repeatedPassword, ({ value, valueOf }) =>
        value() === valueOf(path.password) ? null : { kind: 'users.passwords_do_not_match' },
      );
      readonly(path, { when: ({ state }) => state.submitting() });
    },
    { submission: { action: () => this.register() } },
  );

  protected readonly requirements = computed(() =>
    PASSWORD_REQUIREMENTS.map(({ key, isMet }) => ({ key, met: isMet(this.input().password) })),
  );

  protected readonly passwordFields = [
    { name: 'password', field: this.form.password, visible: signal(false) },
    { name: 'repeatedPassword', field: this.form.repeatedPassword, visible: signal(false) },
  ];

  protected readonly failed = signal(false);

  /** Returns the errors that belong to a field, which the form then shows until that field changes. */
  private async register(): Promise<ValidationError.WithOptionalFieldTree[]> {
    const { firstName, email, password } = this.input();

    this.failed.set(false);
    try {
      await this.usersService.register({
        body: { firstName, email, password, language: this.languageService.language() },
      });
      this.registeredEmail.set(email.trim());
      this.focusAfterRender('h1');
      return [];
    } catch (error) {
      return this.handleErrors(errorCodesOf(error));
    }
  }

  private handleErrors(errorCodes: string[]): ValidationError.WithOptionalFieldTree[] {
    const errors = errorCodes.map((kind) => ({ kind, fieldTree: this.fieldFor(kind) }));

    if (errors.length > 0 && errors.every(({ fieldTree }) => fieldTree)) {
      errors[0].fieldTree!().focusBoundControl();
      return errors;
    }

    // Resetting the form also prevents errors about the passwords that are now empty.
    this.form().reset({ ...this.input(), password: '', repeatedPassword: '' });
    this.failed.set(true);
    this.focusAfterRender('[role=alert]');
    return [];
  }

  private fieldFor(errorCode: string): FieldTree<string> | undefined {
    if (errorCode.startsWith('users.first_name_')) {
      return this.form.firstName;
    }
    if (errorCode.startsWith('users.email_')) {
      return this.form.email;
    }

    return errorCode.startsWith('users.password_') ? this.form.password : undefined;
  }

  private focusAfterRender(selector: string): void {
    afterNextRender(
      () => this.element.nativeElement.querySelector<HTMLElement>(selector)?.focus(),
      { injector: this.injector },
    );
  }
}
