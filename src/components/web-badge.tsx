/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/components/web-badge.tsx
 *
 * Footer for the web build. Shows the installed Expo SDK version and the
 * Expo badge, which switches between light and dark artwork.
 */
import { version } from 'expo/package.json';
import { Image } from 'expo-image';
import { useColorScheme, StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';

/**
 * Version line and Expo badge for the web footer.
 *
 * @returns The badge View.
 */
export function WebBadge() {
  // Picks the badge artwork that matches the current scheme.
  const scheme = useColorScheme();

  return (
    <ThemedView style={styles.container}>
      {/* `version` comes from the installed expo package.json. */}
      <ThemedText type="code" themeColor="textSecondary" style={styles.versionText}>
        v{version}
      </ThemedText>
      <Image
        source={
          scheme === 'dark'
            ? require('@/assets/images/expo-badge-white.png')
            : require('@/assets/images/expo-badge.png')
        }
        style={styles.badgeImage}
      />
    </ThemedView>
  );
}

// Layout styles for the footer.
const styles = StyleSheet.create({
  // Centers the version text and badge in a column.
  container: {
    padding: Spacing.five,
    alignItems: 'center',
    gap: Spacing.two,
  },
  // Center-aligns the version text.
  versionText: {
    textAlign: 'center',
  },
  // Width is fixed. Height comes from the badge's aspect ratio (123 by 24).
  badgeImage: {
    width: 123,
    aspectRatio: 123 / 24,
  },
});
