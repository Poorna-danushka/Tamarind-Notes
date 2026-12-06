import { AuthLayout } from '../auth/components/AuthLayout';
import { useAppSelector } from '../../state/hooks';

export function HomeScreen() {
  const profile = useAppSelector(state => state.auth.profile);

  return (
    <AuthLayout
      title={`Welcome back${profile ? `, ${profile.firstName}` : ''}`}
      description="Discover recipes to cook and save your favourites with personal notes."
    />
  );
}
