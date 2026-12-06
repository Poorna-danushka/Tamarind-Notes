import { useState } from 'react';
import { Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, type } from '../../theme/tokens';

export function WelcomeScreen() {
  const [expanded, setExpanded] = useState(false);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.page}>
        <Text accessibilityRole="header" style={styles.title}>Tamarind Notes</Text>
        <Text style={styles.lead}>A recipe journal for the little changes worth remembering.</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(value => !value)}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <Text style={styles.label}>{expanded ? 'Close sample note' : 'Read a sample cooking note'}</Text>
        </Pressable>
        {expanded && (
          <View style={styles.note}>
            <Text accessibilityRole="header" style={styles.noteTitle}>Red lentil curry</Text>
            <Text style={styles.body}>Next time, add the lime after taking the pan off the heat. I liked the brighter flavour.</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.page, paddingVertical: 64 },
  page: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: spacing.medium },
  title: { fontSize: type.title, color: colors.ink, fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif' },
  lead: { fontSize: type.lead, color: colors.ink },
  button: { alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.medium, paddingVertical: spacing.small, borderRadius: 8, backgroundColor: colors.accent },
  pressed: { opacity: 0.85 },
  label: { color: colors.paper, fontSize: type.body, fontWeight: '600' },
  note: { borderLeftWidth: 2, borderColor: colors.rule, paddingLeft: spacing.medium, gap: spacing.small },
  noteTitle: { color: colors.ink, fontWeight: '700', fontSize: type.lead },
  body: { color: colors.ink, fontSize: type.body },
});
