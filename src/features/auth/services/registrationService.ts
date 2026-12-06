import type { RegistrationValues } from '../validation/registration';

const USERS_URL = 'https://dummyjson.com/users/add';

export async function createSimulatedAccount(values: RegistrationValues): Promise<void> {
  const [firstName = '', ...lastNameParts] = values.name.trim().split(/\s+/);
  const response = await fetch(USERS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName,
      lastName: lastNameParts.join(' '),
      username: values.username.trim(),
      email: values.email.trim(),
      password: values.password,
    }),
  });

  if (!response.ok) {
    throw new Error('The registration request was not accepted. Please try again.');
  }
}
