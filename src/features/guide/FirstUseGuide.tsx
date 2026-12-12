import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { createThemedStyles, useAppTheme } from '../../theme/AppTheme';
import { bodyFont, boldFont } from '../../theme/tokens';
import { finishGuide, hasSeenGuide } from './guideStorage';

const tips = [
  { title: 'Find a recipe', text: 'Choose a category in Discover. Open a dish or tap its heart to save it.' },
  { title: 'Keep your cooking notes', text: 'Open Cookbook to find saved dishes. Choose Add note & photo to record how a dish turned out.' },
  { title: 'Find your account', text: 'Open Profile to see your cookbook totals or sign out.' },
] as const;

export function FirstUseGuide({ ownerId, barHeight, leftInset, rightInset, width }: {
  ownerId: number; barHeight: number; leftInset: number; rightInset: number; width: number;
}) {
  const styles = useStyles();
  const { colors } = useAppTheme();
  const { height } = useWindowDimensions();
  const [step, setStep] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    hasSeenGuide(ownerId).then(seen => { if (alive && !seen) setStep(0); })
      .catch(() => { if (alive) setStep(0); });
    return () => { alive = false; };
  }, [ownerId]);
  const tip = step === null ? undefined : tips[step];
  useEffect(() => {
    if (tip && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(tip.title + '. ' + tip.text);
  }, [tip]);

  function close() {
    setStep(null);
    // A failed preference write can offer the guide again on a future launch.
    void finishGuide(ownerId).catch(() => {});
  }

  if (!tip || step === null || barHeight <= 0) return null;
  const leftEdge = leftInset + 8;
  const rightEdge = width - rightInset - 8;
  const cardWidth = Math.max(1, Math.min(292, rightEdge - leftEdge));
  const target = leftInset + (width - leftInset - rightInset) * (step + 0.5) / tips.length;
  const left = Math.max(leftEdge, Math.min(target - cardWidth / 2, rightEdge - cardWidth));
  return (
    <View style={[styles.anchor, { width: cardWidth, left, bottom: barHeight + 8 }]}>
      <View accessible={false} style={[styles.pointer, { left: Math.max(10, Math.min(cardWidth - 24, target - left - 6)) }]} />
      <View style={styles.card}>
        <ScrollView style={{ maxHeight: Math.max(64, height * 0.28) }} bounces={false}>
          <Text style={styles.count}>Quick guide · {step + 1} of {tips.length}</Text>
          <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>{tip.title}</Text>
          <Text style={styles.body}>{tip.text}</Text>
        </ScrollView>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Skip guide" style={styles.action} onPress={close}>
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={step === tips.length - 1 ? 'Finish guide' : 'Next tip'}
            style={[styles.action, styles.primary]} onPress={() => {
              if (step === tips.length - 1) close();
              else setStep(step + 1);
            }}>
            <Text style={styles.next}>{step === tips.length - 1 ? 'Done' : 'Next'}</Text>
            <Feather accessible={false} name={step === tips.length - 1 ? 'check' : 'arrow-right'} size={16} color={colors.paper} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  anchor: { position: 'absolute', zIndex: 4 },
  pointer: { position: 'absolute', bottom: -5, width: 12, height: 12, backgroundColor: colors.surface,
    borderBottomWidth: 1, borderRightWidth: 1, borderColor: colors.rule, transform: [{ rotate: '45deg' }], zIndex: 2 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.rule, borderRadius: 18,
    paddingHorizontal: 14, paddingTop: 12, paddingBottom: 6, boxShadow: '0 3px 16px rgba(14,44,37,0.16)' },
  count: { fontFamily: boldFont, fontSize: 12, color: colors.accent },
  title: { fontFamily: boldFont, color: colors.ink, fontSize: 18, marginVertical: 3 },
  body: { fontFamily: bodyFont, color: colors.muted, fontSize: 14, lineHeight: 20 },
  actions: { marginTop: 4, flexDirection: 'row', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  action: { minHeight: 48, minWidth: 48, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  skip: { color: colors.muted, fontFamily: boldFont }, next: { color: colors.paper, fontFamily: boldFont },
  primary: { borderRadius: 16, backgroundColor: colors.accent },
}));
