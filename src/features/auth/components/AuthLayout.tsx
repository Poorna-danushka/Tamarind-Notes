import { AppearanceSwitch } from '../../../components/AppearanceSwitch';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createThemedStyles } from '../../../theme/AppTheme';
import { spacing, type } from '../../../theme/tokens';

type AuthLayoutProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.page}>
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
          <AppearanceSwitch />
          <View style={styles.actions}>{children}</View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.page, paddingVertical: spacing.section },
  page: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: spacing.medium },
  title: { color: colors.ink, fontSize: type.title, fontWeight: '700' },
  description: { color: colors.ink, fontSize: type.lead, lineHeight: 28 },
  actions: { alignItems: 'stretch', gap: spacing.medium, marginTop: spacing.small },
}));
