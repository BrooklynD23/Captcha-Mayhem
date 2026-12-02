/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/components/external-link.tsx
 *
 * A Link for URLs outside the app. On native it opens an in-app browser
 * sheet. On web it opens a normal new tab. Expo Router's Link is used for both.
 */
import { Href, Link } from 'expo-router';
import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import { type ComponentProps } from 'react';

// Link props, but href must be a string URL rather than an in-app route.
type Props = Omit<ComponentProps<typeof Link>, 'href'> & { href: Href & string };

/**
 * Link that opens an external URL.
 *
 * @param props.href - The full URL to open.
 * @param props - All other Link props, such as children and style. Spread
 *   onto Link.
 * @returns A Link element that opens the URL.
 */
export function ExternalLink({ href, ...rest }: Props) {
  return (
    <Link
      target="_blank"
      {...rest}
      href={href}
      onPress={async (event) => {
        // Only intercept on native. On web the default link behavior is fine.
        if (process.env.EXPO_OS !== 'web') {
          // Stop the default link action, which would open the system browser.
          event.preventDefault();
          // Open the link in an in-app browser.
          await openBrowserAsync(href, {
            presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
          });
        }
      }}
    />
  );
}
