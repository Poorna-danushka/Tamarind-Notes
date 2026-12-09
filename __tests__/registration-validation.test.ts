import { describe, expect, it } from '@jest/globals';
import { firstRegistrationErrorField, validateRegistration, type RegistrationValues } from '../src/features/auth/validation/registration';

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

describe('firstRegistrationErrorField', () => {
  it('returns the earliest invalid field in the form order', () => {
    expect(firstRegistrationErrorField({
      username: 'Enter a username.',
      email: 'Enter a valid email address.',
      password: 'Use at least 8 characters for your password.',
      name: 'Enter your name.',
    })).toBe('name');
  });

  it('returns the first remaining invalid field or undefined', () => {
    expect(firstRegistrationErrorField({ email: 'Enter a valid email address.', password: 'Use at least 8 characters.' })).toBe('email');
    expect(firstRegistrationErrorField({})).toBeUndefined();
  });
});
