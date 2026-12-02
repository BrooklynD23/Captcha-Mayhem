/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/components/themed-view.tsx
 *
 * View that fills its background from the theme, so the same screen
 * works in light and dark mode without extra code.
 */
import { View, type ViewProps } from 'react-native';

import { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// View props plus two optional hard-coded colors and a theme color key.
export type ThemedViewProps = ViewProps & {
  // Background color for light mode only. Not used by the current code.
  lightColor?: string;
  // Background color for dark mode only. Not used by the current code.
  darkColor?: string;
  // Theme color key for the background. Defaults to 'background'.
  type?: ThemeColor;
};

/**
 * View with a theme-based background color.
 *
 * @param props.style - Extra style, applied after the background color.
 * @param props.lightColor - Declared but not read here. Kept for API parity.
 * @param props.darkColor - Declared but not read here. Kept for API parity.
 * @param props.type - Theme color key. Defaults to 'background'.
 * @param props.otherProps - All other View props, spread onto View.
 * @returns A View element.
 */
export function ThemedView({ style, lightColor, darkColor, type, ...otherProps }: ThemedViewProps) {
  // Looks up the palette for the current scheme.
  const theme = useTheme();

  return <View style={[{ backgroundColor: theme[type ?? 'background'] }, style]} {...otherProps} />;
}
