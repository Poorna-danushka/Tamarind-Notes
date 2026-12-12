import Constants from 'expo-constants';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';

type Reference = { account: string; pair: string };

function fingerprint(parts: string[]) {
  return digestStringAsync(CryptoDigestAlgorithm.SHA256, JSON.stringify(parts));
}

// A local typo check for one public classroom account. A successful server response is always required.
export async function matchesConfiguredAccount(
  username: string,
  password: string,
  reference: Reference | undefined = Constants.expoConfig?.extra?.classroomAccount,
): Promise<boolean> {
  if (!reference) return true;
  const name = username.trim().toLowerCase();
  if (await fingerprint([name]) !== reference.account) return true;
  return await fingerprint([name, password]) === reference.pair;
}
