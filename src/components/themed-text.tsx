/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/components/themed-text.tsx
 *
 * Text component that picks its color from the light or dark theme and
 * applies a preset type style. Most screens use this instead of Text.
 */
import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, GameFonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Text props plus two extras: a preset type style and a theme color key.
export type ThemedTextProps = TextProps & {
  // Preset style key. Each key maps to an entry in `styles` below.
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  // Key into the theme palette. Defaults to the normal text color.
  themeColor?: ThemeColor;
};

/**
 * Themed Text. Color comes from the theme, and `type` sets the font.
 *
 * @param props.style - Extra style, applied last so it wins over the preset.
 * @param props.type - Preset style key. Defaults to 'default'.
 * @param props.themeColor - Theme color key. Defaults to 'text'.
 * @param props - Remaining Text props, such as children, spread onto Text.
 * @returns A Text element.
 */
export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  // Looks up the palette for the current scheme.
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

// Preset type styles. Sizes are in px. Each entry is one value of `type`.
const styles = StyleSheet.create({
  // Body text for small labels.
  small: {
    fontFamily: GameFonts.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
  // Same size as `small` but bold, for headers inside a card.
  smallBold: {
    fontFamily: GameFonts.bold,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
  },
  // Default body text.
  default: {
    fontFamily: GameFonts.regular,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  // Largest heading, used for big titles.
  title: {
    fontFamily: GameFonts.bold,
    fontSize: 48,
    fontWeight: 600,
    lineHeight: 52,
  },
  // Section heading.
  subtitle: {
    fontFamily: GameFonts.bold,
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 600,
  },
  // Link text. Line height is taller so tap targets stay comfortable.
  link: {
    fontFamily: GameFonts.regular,
    lineHeight: 30,
    fontSize: 14,
  },
  // Link text in a fixed blue. The color is hard-coded, not from the theme.
  linkPrimary: {
    fontFamily: GameFonts.regular,
    lineHeight: 30,
    fontSize: 14,
    color: '#3c87f7',
  },
  // Monospace text for code-like values.
  code: {
    fontFamily: Fonts.mono,
    // Android needs heavier weight for mono. Falls back to 500 elsewhere.
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
