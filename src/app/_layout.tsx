/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/app/_layout.tsx
 *
 * Root layout for Expo Router. Every screen in src/app/ renders inside this
 * file. It loads the game font, picks the light or dark theme, and wraps the
 * app in the settings provider and the bottom tab bar.
 */
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { useFonts } from '@expo-google-fonts/fredoka/useFonts';

import { AnimatedSplashOverlay } from '@/components/animated-splash';
import AppTabs from '@/components/app-tabs';
import { SettingsProvider } from '@/context/settings';

// Keep the native splash screen up until the fonts are ready.
SplashScreen.preventAutoHideAsync();

/**
 * Root layout component. Renders nothing until the fonts load, then renders
 * the providers, the splash overlay, and the tabs.
 *
 * @returns The app shell, or null while fonts are still loading.
 */
export default function TabLayout() {
  // 'dark' or 'light', taken from the device setting.
  const colorScheme = useColorScheme();
  // Fredoka is the game's font; two weights are used (medium and bold).
  const [fontsLoaded] = useFonts({ Fredoka_500Medium, Fredoka_700Bold });

  // Render nothing until the fonts load so text never shows in a fallback font.
  if (!fontsLoaded) {
    return null;
  }

  return (
    // Settings sit outermost so every screen can read them.
    <SettingsProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <AppTabs />
      </ThemeProvider>
    </SettingsProvider>
  );
}
