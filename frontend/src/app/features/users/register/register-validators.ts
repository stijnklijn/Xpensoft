import { FieldValidator } from '@angular/forms/signals';

// The backend checks the same rules in UsersService and Program.cs. The kinds are the keys of the messages in
// `errors.users`, which are named after the error codes of the backend.

const FIRST_NAME_MAX_LENGTH = 50;
const EMAIL_MAX_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;

export const PASSWORD_REQUIREMENTS = [
  { key: 'length', isMet: (password: string) => password.length >= PASSWORD_MIN_LENGTH },
  { key: 'uppercase', isMet: (password: string) => /[A-Z]/.test(password) },
  { key: 'lowercase', isMet: (password: string) => /[a-z]/.test(password) },
  { key: 'digit', isMet: (password: string) => /[0-9]/.test(password) },
  { key: 'symbol', isMet: (password: string) => /[^A-Za-z0-9]/.test(password) },
];

export const validateFirstName: FieldValidator<string> = ({ value }) => {
  const firstName = value().trim();

  if (firstName.length === 0) {
    return { kind: 'users.first_name_required' };
  }

  return firstName.length > FIRST_NAME_MAX_LENGTH ? { kind: 'users.first_name_too_long' } : null;
};

export const validateEmail: FieldValidator<string> = ({ value }) => {
  const email = value().trim();

  return email.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(email)
    ? null
    : { kind: 'users.email_invalid' };
};

export const validatePassword: FieldValidator<string> = ({ value }) => {
  if (value().length > PASSWORD_MAX_LENGTH) {
    return { kind: 'users.password_too_long' };
  }

  return PASSWORD_REQUIREMENTS.every(({ isMet }) => isMet(value()))
    ? null
    : { kind: 'users.password_invalid' };
};
