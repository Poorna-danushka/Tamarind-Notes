import type { PropsWithChildren } from 'react';
import { BlurView, type BlurViewProps } from 'expo-blur';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useAppTheme } from '../theme/AppTheme';

type Props = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  material?: 'sheet' | 'dock';
  target?: BlurViewProps['blurTarget'];
}>;

export function GlassPanel({ children, style, material = 'sheet', target }: Props) {
  const { colors, mode, reduceTransparency } = useAppTheme();
  const useBlur = !reduceTransparency && (Platform.OS === 'ios' || Boolean(target));
  const tint = material === 'dock' ? colors.dock : colors.glass;
  return (
    <View style={[styles.panel, { borderColor: reduceTransparency ? colors.rule : colors.edge }, style]}>
      {useBlur ? (
        <BlurView pointerEvents="none" style={StyleSheet.absoluteFill}
          blurTarget={target} blurMethod="dimezisBlurViewSdk31Plus"
          tint={mode === 'dark' ? 'systemThinMaterialDark' : 'systemThinMaterialLight'} intensity={55} />
      ) : null}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: reduceTransparency ? colors.surface : tint }]} />
      {children}
    </View>
  );
}
const styles = StyleSheet.create({
  panel: { overflow: 'hidden', borderWidth: 1, borderRadius: 24 },
});
