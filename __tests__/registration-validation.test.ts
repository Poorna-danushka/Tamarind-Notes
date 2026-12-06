import { describe, expect, it } from '@jest/globals';
import { validateRegistration, type RegistrationValues } from '../src/features/auth/validation/registration';

const validValues: RegistrationValues = {
  name: 'Tamarind Cook',
  username: 'tamarind_cook',
  email: 'cook@example.com',
  password: 'Cooking123',
};

describe('validateRegistration', () => {
  it('accepts a complete valid registration', () => {
    expect(validateRegistration(validValues)).toEqual({});
  });

  it('returns field errors for blank and malformed values', () => {
    expect(validateRegistration({ name: ' ', username: 'a!', email: 'not-an-email', password: 'short' })).toEqual({
      name: 'Enter your name.',
      username: 'Use 3–20 letters, numbers, or underscores.',
      email: 'Enter a valid email address.',
      password: 'Use at least 8 characters for your password.',
    });
  });

  it('trims surrounding whitespace before validating', () => {
    expect(validateRegistration({
      name: '  Tamarind Cook  ',
      username: '  tamarind_cook  ',
      email: '  cook@example.com  ',
      password: validValues.password,
    })).toEqual({});
  });
});
