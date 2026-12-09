import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createThemedStyles } from '../theme/AppTheme';
import { editorial, spacing } from '../theme/tokens';
import { AppearanceSwitch } from './AppearanceSwitch';

export function JournalHeader({ children }: { children?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.header}>
      <Text style={styles.brand}>Tamarind Notes</Text>
      <View style={styles.tools}><AppearanceSwitch />{children}</View>
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.small, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.rule, paddingBottom: spacing.small },
  brand: { fontFamily: editorial, color: colors.ink, fontSize: 22, flexShrink: 1 },
  tools: { flexDirection: 'row', alignItems: 'center' },
}));
