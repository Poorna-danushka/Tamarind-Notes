import { AuthLayout } from './AuthLayout';
import type { UserProfile } from '../types';

type SessionReadyScreenProps = {
  profile: UserProfile;
};

export function SessionReadyScreen({ profile }: SessionReadyScreenProps) {
  return (
    <AuthLayout
      title={`Welcome back, ${profile.firstName}`}
      description="Your saved recipes and cooking notes are ready."
    />
  );
}
