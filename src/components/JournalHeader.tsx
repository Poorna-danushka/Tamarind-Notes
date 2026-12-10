import type { ReactNode } from 'react';
import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, useAppTheme } from '../theme/AppTheme';
import { editorial, spacing, type } from '../theme/tokens';
import { AppearanceSwitch } from './AppearanceSwitch';

export function JournalHeader({ children }: { children?: ReactNode }) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  return (
    <View style={styles.header}>
      <View style={styles.identity}>
        <View style={styles.mark}><Feather accessible={false} name="book-open" size={17} color={colors.accent} /></View>
        <Text style={styles.brand}>Tamarind Notes</Text>
      </View>
      <View style={styles.tools}><AppearanceSwitch />{children}</View>
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.small, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.rule, paddingBottom: spacing.small },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.small, flexShrink: 1 },
  mark: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.wash },
  brand: { fontFamily: editorial, color: colors.ink, fontSize: type.body, flexShrink: 1, fontWeight: '600' },
  tools: { flexDirection: 'row', alignItems: 'center' },
}));
