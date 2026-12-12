import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createThemedStyles } from '../theme/AppTheme';
import { editorial, spacing } from '../theme/tokens';
import { BrandMark } from './BrandMark';

export function JournalHeader({ children }: { children?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.header}>
      <View style={styles.identity}>
        <BrandMark decorative size={36} />
        <Text style={styles.brand}>Cloveleaf</Text>
      </View>
      {children ? <View style={styles.tools}>{children}</View> : null}
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.small, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.rule, paddingBottom: spacing.small },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.small, flexShrink: 1 },
  brand: { fontFamily: editorial, color: colors.ink, fontSize: 25, flexShrink: 1, letterSpacing: -1 },
  tools: { flexDirection: 'row', alignItems: 'center' },
}));
