import { NavigationContext } from '@react-navigation/native';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { OperationFeedback, type FeedbackMessage } from '../../../components/OperationFeedback';

const FeedbackContext = createContext<((message: FeedbackMessage | null) => void) | null>(null);

export function useCookbookFeedback() {
  const report = useContext(FeedbackContext);
  if (!report) throw new Error('A cookbook action needs a feedback area.');
  return report;
}

// The list owns the notice so a removed or recycled recipe row cannot take it off screen.
export function CookbookFeedbackArea({ children, fill = false }: { children: ReactNode; fill?: boolean }) {
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const navigation = useContext(NavigationContext);
  useEffect(() => navigation?.addListener('blur', () => setFeedback(null)), [navigation]);
  const report = useCallback((message: FeedbackMessage | null) => {
    if (navigation?.isFocused() !== false) setFeedback(message);
  }, [navigation]);

  return <FeedbackContext.Provider value={report}>
    <View style={fill ? styles.fill : undefined}>
      {children}
      {feedback ? <View style={fill ? styles.listNotice : styles.inlineNotice}>
        <OperationFeedback {...feedback} onDismiss={() => setFeedback(null)} />
      </View> : null}
    </View>
  </FeedbackContext.Provider>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  listNotice: { alignSelf: 'center', width: '100%', maxWidth: 740, paddingHorizontal: 16, paddingVertical: 6 },
  inlineNotice: { marginTop: 8 },
});
