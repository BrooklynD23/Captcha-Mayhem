/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/constants/theme.ts
 *
 * Shared design tokens: colors (light and dark), fonts, spacing and layout
 * sizes. Screens and components import from here instead of hard-coding
 * values, so a visual change only has to be made in one place.
 */

// Global CSS variables (web font stacks) are loaded once through this import.
import '@/global.css';

import { Platform } from 'react-native';

// Background and text colors for the two color schemes. Both schemes use the
// same navy base and differ only in a few surface shades.
export const Colors = {
  light: {
    // Main text color (white on the navy background).
    text: '#FFFFFF',
    // Screen background.
    background: '#252C52',
    // Cards and raised areas that sit on the background.
    backgroundElement: '#252C52',
    // Background of a pressed or selected item.
    backgroundSelected: '#39456F',
    // Muted text for hints and captions.
    textSecondary: '#B8C0DD',
  },
  dark: {
    // Main text color (white on the navy background).
    text: '#FFFFFF',
    // Screen background.
    background: '#252C52',
    // Slightly darker than the background.
    backgroundElement: '#202747',
    // Background of a pressed or selected item.
    backgroundSelected: '#303B64',
    // Muted text for hints and captions.
    textSecondary: '#AEB8D8',
  },
} as const;

// Union of the color keys that both schemes share, so a key missing from
// either scheme is a compile-time error.
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

// System font family names for each platform. Keys (sans, serif, rounded,
// mono) are the same on every platform so callers never branch on OS.
export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    // Android and other native platforms: generic families only.
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    // Web: these point at the CSS variables defined in src/global.css.
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

// Fredoka font weights bundled with the app. The names must match the fonts
// loaded in src/app/_layout.tsx, otherwise text falls back to the system font.
export const GameFonts = {
  // Regular weight (Fredoka 500) for body text.
  regular: 'Fredoka_500Medium',
  // Bold weight (Fredoka 700) for titles and emphasis.
  bold: 'Fredoka_700Bold',
} as const;

// Spacing scale in logical pixels. Names are ordinal (half, one, two, ...)
// so the scale reads as a sequence instead of exact pixel values.
export const Spacing = {
  // 2px: hairline gaps.
  half: 2,
  // 4px: tight gaps between small elements.
  one: 4,
  // 8px: default gap between related items.
  two: 8,
  // 16px: standard screen gutter.
  three: 16,
  // 24px: gaps between sections.
  four: 24,
  // 32px: large separation between groups.
  five: 32,
  // 64px: very large vertical spacing.
  six: 64,
} as const;

// Extra bottom padding so content is not hidden behind the tab bar. The
// values are approximate tab bar heights for iOS and Android; web and other
// platforms use 0.
export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;

// Maximum content width in pixels. Stops content from stretching edge to edge
// on wide screens such as desktop web.
export const MaxContentWidth = 800;
