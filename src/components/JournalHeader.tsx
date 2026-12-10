import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createThemedStyles } from '../theme/AppTheme';
import { editorial, spacing, type } from '../theme/tokens';
import { AppearanceSwitch } from './AppearanceSwitch';
import { BrandMark } from './BrandMark';

export function JournalHeader({ children }: { children?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.header}>
      <View style={styles.identity}>
        <BrandMark size={36} />
        <Text style={styles.brand}>Tamarind Notes</Text>
      </View>
      <View style={styles.tools}><AppearanceSwitch />{children}</View>
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.small, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.rule, paddingBottom: spacing.small },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.small, flexShrink: 1 },
  brand: { fontFamily: editorial, color: colors.ink, fontSize: type.body, flexShrink: 1, fontWeight: '600' },
  tools: { flexDirection: 'row', alignItems: 'center' },
}));
