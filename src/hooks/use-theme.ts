/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/hooks/use-theme.ts
 *
 * Returns the palette for the current light or dark scheme. Every themed
 * component reads its colors through this hook.
 */

/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/**
 * Current theme palette.
 *
 * @returns The Colors entry for 'light' or 'dark'. Anything that is not
 *   'dark' falls back to light.
 */
export function useTheme() {
  // Current system scheme from the platform-specific hook.
  const scheme = useColorScheme();
  // Map the scheme to a palette key. Unknown or null values become light.
  const theme = scheme === 'dark' ? 'dark' : 'light';

  return Colors[theme];
}
