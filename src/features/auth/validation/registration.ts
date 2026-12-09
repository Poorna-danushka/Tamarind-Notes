export type RegistrationValues = {
  name: string;
  username: string;
  email: string;
  password: string;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

export function firstRegistrationErrorField(errors: RegistrationErrors): keyof RegistrationValues | undefined {
  return (['name', 'username', 'email', 'password'] as const).find(field => Boolean(errors[field]));
}

export function validateRegistration(values: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const name = values.name.trim();
  const username = values.username.trim();
  const email = values.email.trim();

  if (!name) {
    errors.name = 'Enter your name.';
  } else if (name.length > 80) {
    errors.name = 'Your name must be 80 characters or fewer.';
  }

  if (!username) {
    errors.username = 'Enter a username.';
  } else if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    errors.username = 'Use 3–20 letters, numbers, or underscores.';
  }

  if (!email) {
    errors.email = 'Enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (values.password.length < 8) {
    errors.password = 'Use at least 8 characters for your password.';
  }

  return errors;
}
