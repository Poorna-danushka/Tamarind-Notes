export type LoginValues = {
  username: string;
  password: string;
};

export type LoginErrors = Partial<Record<keyof LoginValues, string>>;

export function validateLogin(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {};

  if (!values.username.trim()) {
    errors.username = 'Enter your username.';
  }

  if (!values.password.trim()) {
    errors.password = 'Enter your password.';
  }

  return errors;
}
