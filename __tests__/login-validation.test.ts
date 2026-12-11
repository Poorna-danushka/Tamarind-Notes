import { describe, expect, it } from '@jest/globals';
import { validateLogin } from '../src/features/auth/validation/login';

describe('validateLogin', () => {
  it('requires a username and password', () => {
    expect(validateLogin({ username: '', password: '' })).toEqual({
      username: 'Enter your username.',
      password: 'Enter your password.',
    });
  });

  it('treats whitespace-only values as blank', () => {
    expect(validateLogin({ username: '  ', password: '   ' })).toEqual({
      username: 'Enter your username.',
      password: 'Enter your password.',
    });
  });

  it('accepts populated fields without interpreting credentials', () => {
    expect(validateLogin({ username: 'test_user', password: 'not-a-real-password' })).toEqual({});
  });
});
