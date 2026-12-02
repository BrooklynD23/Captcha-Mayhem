/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/hooks/use-color-scheme.web.ts
 *
 * Web color-scheme hook. Expo picks this file over use-color-scheme.ts on
 * web. It returns 'light' during the first render, which matches the static
 * HTML, then switches to the real scheme after hydration.
 */
import { useEffect, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

/**
 * To support static rendering, this value needs to be re-calculated on the
 * client side for web.
 *
 * @returns The real scheme after the first client render, or 'light' before.
 */
export function useColorScheme() {
  // False during server render and the first client render. Becomes true
  // after the effect below runs.
  const [hasHydrated, setHasHydrated] = useState(false);

  // Runs once on the client, after the first paint. Sets the hydrated flag.
  useEffect(() => {
    setHasHydrated(true);
  }, []);

  // The real scheme from React Native's hook.
  const colorScheme = useRNColorScheme();

  // Before hydration, report 'light' so server and client markup match.
  if (hasHydrated) {
    return colorScheme;
  }

  return 'light';
}
