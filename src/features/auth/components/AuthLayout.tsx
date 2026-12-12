import { PageWash } from '../../../components/PageWash';
import { GlassPanel } from '../../../components/GlassPanel';
import { JournalHeader } from '../../../components/JournalHeader';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createThemedStyles } from '../../../theme/AppTheme';
import { bodyFont, editorial, spacing, type } from '../../../theme/tokens';

type AuthLayoutProps = {
  title: string;
  description: string;
  children?: ReactNode;
  cover?: ReactNode;
  hasNativeHeader?: boolean;
};

export function AuthLayout({ title, description, children, cover, hasNativeHeader = false }: AuthLayoutProps) {
  const styles = useStyles();
  return (
    <SafeAreaView edges={hasNativeHeader ? ['left', 'bottom', 'right'] : undefined} style={styles.safeArea}>
      <PageWash />
      <ScrollView automaticallyAdjustKeyboardInsets contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.page}>
          {hasNativeHeader ? null : <JournalHeader />}
          {cover}
          {cover ? <GlassPanel style={styles.caption}>
            <Text style={styles.description}>{description}</Text>
            <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          </GlassPanel> : <View style={styles.heading}>
            <Text accessibilityRole="header" style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>}
          <View style={styles.actions}>{children}</View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, padding: spacing.page, paddingVertical: spacing.section },
  page: { width: '100%', maxWidth: 620, alignSelf: 'center', gap: spacing.medium },
  title: { color: colors.ink, fontSize: type.title, fontFamily: editorial },
  description: { color: colors.muted, fontFamily: bodyFont, fontSize: type.body, lineHeight: 24 },
  heading: { gap: spacing.small },
  caption: { marginTop: -48, marginHorizontal: 10, padding: spacing.medium, gap: 4 },
  actions: { alignItems: 'stretch', gap: spacing.medium, marginTop: spacing.small, paddingBottom: spacing.section },
}));
