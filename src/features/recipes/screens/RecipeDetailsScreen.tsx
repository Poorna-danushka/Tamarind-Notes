import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthLayout } from '../../auth/components/AuthLayout';
import type { SignedInStackParamList } from '../../../navigation/signedInTypes';

type Props = NativeStackScreenProps<SignedInStackParamList, 'RecipeDetails'>;

export function RecipeDetailsScreen({ route }: Props) {
  return (
    <AuthLayout
      title="Recipe details"
      description={`Recipe ID: ${route.params.recipeId}`}
    />
  );
}
