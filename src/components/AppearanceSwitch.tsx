import { StyleSheet, Switch, Text, View } from 'react-native';
import { useAppTheme } from '../theme/AppTheme';
import { spacing, type } from '../theme/tokens';

export function AppearanceSwitch() {
  const { colors, mode, setMode } = useAppTheme();
  return (
    <View style={styles.row}>
      <Text accessible={false} style={[styles.label, { color: colors.ink }]}>Dark mode</Text>
      <Switch
        accessibilityRole="switch"
        accessibilityState={{ checked: mode === 'dark' }}
        accessibilityLabel="Dark mode"
        accessibilityHint="Changes the appearance throughout the app"
        value={mode === 'dark'}
        onValueChange={enabled => setMode(enabled ? 'dark' : 'light')}
        trackColor={{ false: colors.muted, true: colors.accent }}
        ios_backgroundColor={colors.muted}
        thumbColor={colors.paper}
        hitSlop={8}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.medium },
  label: { flexShrink: 1, fontSize: type.body },
});
