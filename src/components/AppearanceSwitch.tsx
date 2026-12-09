import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet } from 'react-native';
import { useAppTheme } from '../theme/AppTheme';

export function AppearanceSwitch() {
  const { colors, mode, setMode } = useAppTheme();
  const dark = mode === 'dark';
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="Dark mode"
      accessibilityState={{ checked: dark }}
      accessibilityHint="Changes the appearance throughout the app"
      onPress={() => setMode(dark ? 'light' : 'dark')}
      style={({ pressed }) => [styles.control, pressed && styles.pressed]}>
      <Feather accessible={false} name={dark ? 'sun' : 'moon'} color={colors.ink} size={21} />
    </Pressable>
  );
}
const styles = StyleSheet.create({
  control: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.65 },
});
