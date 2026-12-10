import { Image, StyleSheet, View } from 'react-native';

type BrandMarkProps = { size?: number };

export function BrandMark({ size = 40 }: BrandMarkProps) {
  const radius = Math.round(size * 0.28);
  return (
    <View accessible accessibilityLabel="Tamarind Notes app icon" style={[styles.frame, { width: size, height: size, borderRadius: radius }]}>
      <Image accessible={false} resizeMode="cover" source={require('../../assets/app-icon.png')} style={{ width: size, height: size }} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
});
