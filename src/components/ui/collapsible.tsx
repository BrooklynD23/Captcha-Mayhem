/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/components/ui/collapsible.tsx
 *
 * Expandable section: a tappable heading that shows or hides its children
 * with a chevron. Kept from the Expo template. Not used by the game screens.
 */
import { SymbolView } from 'expo-symbols';
import { PropsWithChildren, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Heading that toggles a body section open and closed.
 *
 * @param props.children - Content shown when the section is open.
 * @param props.title - Text shown in the heading.
 * @returns The heading, plus the body when it is open.
 */
export function Collapsible({ children, title }: PropsWithChildren & { title: string }) {
  // True while the body is visible.
  const [isOpen, setIsOpen] = useState(false);
  const theme = useTheme();

  return (
    <ThemedView>
      <Pressable
        style={({ pressed }) => [styles.heading, pressed && styles.pressedHeading]}
        // Flip the open state. The functional update reads the latest value.
        onPress={() => setIsOpen((value) => !value)}>
        <ThemedView type="backgroundElement" style={styles.button}>
          {/* Chevron. Points right when closed and down when open. */}
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
            size={14}
            weight="bold"
            tintColor={theme.text}
            style={{ transform: [{ rotate: isOpen ? '-90deg' : '90deg' }] }}
          />
        </ThemedView>

        <ThemedText type="small">{title}</ThemedText>
      </Pressable>
      {/* Body is mounted only while open, with a short fade-in. */}
      {isOpen && (
        <Animated.View entering={FadeIn.duration(200)}>
          <ThemedView type="backgroundElement" style={styles.content}>
            {children}
          </ThemedView>
        </Animated.View>
      )}
    </ThemedView>
  );
}

// Layout styles for the collapsible heading and body.
const styles = StyleSheet.create({
  // Row that holds the chevron and the title.
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  // Dims the heading while it is pressed.
  pressedHeading: {
    opacity: 0.7,
  },
  // Round chevron container. 12px radius gives the circle look.
  button: {
    width: Spacing.four,
    height: Spacing.four,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Box around the body content, indented under the heading.
  content: {
    marginTop: Spacing.three,
    borderRadius: Spacing.three,
    marginLeft: Spacing.four,
    padding: Spacing.four,
  },
});
