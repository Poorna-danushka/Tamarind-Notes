import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, type ImageStyle, type StyleProp } from 'react-native';
import { Image, type ImageRef } from 'expo-image';
import { createThemedStyles } from '../theme/AppTheme';
import { bodyFont, type as typography } from '../theme/tokens';
import { useAppSelector } from '../state/hooks';
import { canFetchRecipeImage, recipeImageCacheCandidates, recipeImageMode } from '../features/recipes/services/recipeImagePolicy';

type RecipeImageProps = {
  uri: string;
  style: StyleProp<ImageStyle>;
  accessibilityLabel: string;
  accessible?: boolean;
};

export function RecipeImage({ uri, style, accessibilityLabel, accessible = true }: RecipeImageProps) {
  const canFetchRemote = useAppSelector(state =>
    canFetchRecipeImage(state.network.isConnected, state.network.isInternetReachable));
  const connectionRevision = useAppSelector(state => state.network.connectionRevision);
  const activeRequest = useRef({ uri, connectionRevision });
  const [offlineCache, setOfflineCache] = useState<{ uri: string; image: ImageRef | null } | null>(null);
  const [failedImage, setFailedImage] = useState<{ uri: string; connectionRevision: number } | null>(null);

  useLayoutEffect(() => {
    activeRequest.current = { uri, connectionRevision };
  }, [uri, connectionRevision]);

  useEffect(() => {
    let active = true;
    const readCachedVariant = async () => {
      for (const candidate of recipeImageCacheCandidates(uri)) {
        try {
          const image = await Image.readFromCacheAsync(candidate);
          if (image) {
            if (active) setOfflineCache({ uri, image });
            return;
          }
        } catch {
          // A missing cache variant is expected; continue through the known sizes.
        }
      }
      if (active) setOfflineCache({ uri, image: null });
    };
    void readCachedVariant();

    return () => {
      active = false;
    };
  }, [uri, canFetchRemote]);

  const cachedImage = offlineCache?.uri === uri ? offlineCache.image : null;
  const imageMode = recipeImageMode(canFetchRemote, cachedImage !== null);

  if (imageMode === 'placeholder') {
    return <Placeholder accessible={accessible} label={accessibilityLabel} style={style} />;
  }

  if (imageMode === 'cached' && cachedImage) {
    return <Image accessible={accessible} accessibilityLabel={accessibilityLabel} contentFit="cover" source={cachedImage} style={style} />;
  }

  if (failedImage?.uri === uri && failedImage.connectionRevision === connectionRevision) {
    if (cachedImage) {
      return <Image accessible={accessible} accessibilityLabel={accessibilityLabel} contentFit="cover" source={cachedImage} style={style} />;
    }
    return <Placeholder accessible={accessible} label={accessibilityLabel} style={style} />;
  }

  return (
    <Image
      accessible={accessible}
      accessibilityLabel={accessibilityLabel}
      cachePolicy="disk"
      contentFit="cover"
      onError={() => {
        if (activeRequest.current.uri === uri && activeRequest.current.connectionRevision === connectionRevision) {
          setFailedImage({ uri, connectionRevision });
        }
      }}
      onLoad={() => {
        if (activeRequest.current.uri === uri && activeRequest.current.connectionRevision === connectionRevision) {
          setFailedImage(current => current?.uri === uri && current.connectionRevision === connectionRevision ? null : current);
        }
      }}
      placeholder={cachedImage ?? undefined}
      placeholderContentFit="cover"
      source={{ uri, cacheKey: uri }}
      style={style}
      transition={0}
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
  placeholderText: { color: colors.muted, fontFamily: bodyFont, fontSize: typography.caption, textAlign: 'center' },
}));
