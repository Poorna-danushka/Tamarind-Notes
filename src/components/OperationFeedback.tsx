import Feather from '@expo/vector-icons/Feather';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, useAppTheme } from '../theme/AppTheme';
import { bodyFont, boldFont, type } from '../theme/tokens';

export type FeedbackMessage = {
  tone: 'success' | 'error' | 'info';
  title: string;
  detail?: string;
};

export function OperationFeedback({ tone, title, detail, onDismiss }: FeedbackMessage & { onDismiss?: () => void }) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const tint = tone === 'error' ? colors.error : tone === 'success' ? colors.accent : colors.muted;
  const spoken = detail ? `${title}. ${detail}` : title;

  useEffect(() => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(spoken);
  }, [spoken]);

  return (
    <View style={[styles.panel, { borderColor: tint }, tone === 'success' && styles.success]}>
      <View accessible accessibilityLabel={spoken}
        accessibilityRole={tone === 'error' ? 'alert' : 'text'}
        accessibilityLiveRegion={tone === 'error' ? 'assertive' : 'polite'} style={styles.message}>
        <Feather accessible={false} name={tone === 'success' ? 'check-circle' : tone === 'error' ? 'alert-circle' : 'info'}
          color={tint} size={21} />
        <View style={styles.copy}>
          <Text style={[styles.title, { color: tint }]}>{title}</Text>
          {detail ? <Text style={styles.detail}>{detail}</Text> : null}
        </View>
      </View>
      {onDismiss ? <Pressable accessibilityRole="button" accessibilityLabel="Dismiss feedback" onPress={onDismiss}
        style={({ pressed }) => [styles.dismiss, pressed && styles.pressed]}>
        <Feather accessible={false} name="x" size={19} color={colors.ink} />
      </Pressable> : null}
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  panel: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 16, backgroundColor: colors.surface },
  success: { backgroundColor: colors.wash },
  message: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12 },
  copy: { flex: 1, gap: 3 },
  title: { fontFamily: boldFont, fontSize: type.body },
  detail: { fontFamily: bodyFont, color: colors.ink, fontSize: type.caption, lineHeight: 21 },
  dismiss: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.65 },
}));
