import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, type ImageStyle, type StyleProp } from 'react-native';
import { Image, type ImageRef } from 'expo-image';
import { createThemedStyles } from '../theme/AppTheme';
import { type as typography } from '../theme/tokens';
import { useAppSelector } from '../state/hooks';
import { recipeImageMode } from '../features/recipes/services/recipeImagePolicy';

type RecipeImageProps = {
  uri: string;
  style: StyleProp<ImageStyle>;
  accessibilityLabel: string;
  accessible?: boolean;
};

export function RecipeImage({ uri, style, accessibilityLabel, accessible = true }: RecipeImageProps) {
  const isOnline = useAppSelector(state =>
    state.network.isConnected === true && state.network.isInternetReachable === true);
  const [offlineCache, setOfflineCache] = useState<{ uri: string; image: ImageRef | null } | null>(null);
  const [failedUri, setFailedUri] = useState<string | null>(null);

  useEffect(() => {
    if (isOnline) return;

    let active = true;
    Image.readFromCacheAsync(uri)
      .then(image => {
        if (active) setOfflineCache({ uri, image });
      })
      .catch(() => {
        if (active) setOfflineCache({ uri, image: null });
      });

    return () => {
      active = false;
    };
  }, [isOnline, uri]);

  const cachedImage = offlineCache?.uri === uri ? offlineCache.image : null;
  const imageMode = recipeImageMode(isOnline, cachedImage !== null);

  if (imageMode === 'placeholder') {
    return <Placeholder accessible={accessible} label={accessibilityLabel} style={style} />;
  }

  if (imageMode === 'cached' && cachedImage) {
    return <Image accessible={accessible} accessibilityLabel={accessibilityLabel} contentFit="cover" source={cachedImage} style={style} />;
  }

  if (failedUri === uri) return <Placeholder accessible={accessible} label={accessibilityLabel} style={style} />;

  return (
    <Image
      accessible={accessible}
      accessibilityLabel={accessibilityLabel}
      cachePolicy="disk"
      contentFit="cover"
      onError={() => setFailedUri(uri)}
      onLoad={() => setFailedUri(current => current === uri ? null : current)}
      source={{ uri, cacheKey: uri }}
      style={style}
    />
  );
}

function Placeholder({ accessible, label, style }: { accessible: boolean; label: string; style: StyleProp<ImageStyle> }) {
  const styles = useStyles();
  return (
    <View accessible={accessible} accessibilityLabel={`${label} unavailable`} style={[style, styles.placeholder]}>
      <Text accessible={false} style={styles.placeholderText}>Image unavailable</Text>
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  placeholder: { backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  placeholderText: { color: colors.muted, fontSize: typography.caption, textAlign: 'center' },
}));
