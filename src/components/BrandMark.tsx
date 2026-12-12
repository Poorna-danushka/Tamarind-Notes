import { Image, StyleSheet, View } from 'react-native';

type BrandMarkProps = { size?: number; decorative?: boolean };

export function BrandMark({ size = 40, decorative = false }: BrandMarkProps) {
  const radius = Math.round(size * 0.28);
  return (
    <View accessible={!decorative} accessibilityElementsHidden={decorative} importantForAccessibility={decorative ? 'no-hide-descendants' : 'auto'} accessibilityLabel="Cloveleaf app icon" style={[styles.frame, { width: size, height: size, borderRadius: radius }]}>
      <Image accessible={false} resizeMode="cover" source={require('../../assets/brand-mark.png')} style={{ width: size, height: size }} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
});
