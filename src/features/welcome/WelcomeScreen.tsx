import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { toggleSampleNote } from './welcomeSlice';
import { ActionButton } from '../../components/ActionButton';
import { createThemedStyles } from '../../theme/AppTheme';
import { bodyFont, boldFont, spacing, type } from '../../theme/tokens';

export function WelcomeScreen() {
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const expanded = useAppSelector(state => state.welcome.sampleNoteExpanded);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.page}>
        <Text accessibilityRole="header" style={styles.title}>Cloveleaf</Text>
        <Text style={styles.lead}>A recipe journal for the little changes worth remembering.</Text>
        <ActionButton
          accessibilityHint={expanded ? 'Closes the example cooking note' : 'Opens the example cooking note'}
          icon={expanded ? 'x' : 'book-open'}
          label={expanded ? 'Close sample note' : 'Read a sample cooking note'}
          onPress={() => dispatch(toggleSampleNote())}
        />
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

const useStyles = createThemedStyles(colors => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.page, paddingVertical: 64 },
  page: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: spacing.medium },
  title: { fontSize: type.title, color: colors.ink, fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif' },
  lead: { fontFamily: bodyFont, fontSize: type.lead, color: colors.ink },
  note: { borderLeftWidth: 2, borderColor: colors.rule, paddingLeft: spacing.medium, gap: spacing.small },
  noteTitle: { color: colors.ink, fontFamily: boldFont, fontSize: type.lead },
  body: { color: colors.ink, fontFamily: bodyFont, fontSize: type.body },
}));
