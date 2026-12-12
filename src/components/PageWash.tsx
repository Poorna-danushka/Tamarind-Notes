import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import { useAppTheme } from '../theme/AppTheme';

export function PageWash() {
  const { colors } = useAppTheme();
  return <LinearGradient pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}
    colors={[colors.glow, colors.paper, colors.sunset]} locations={[0, 0.55, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />;
}
