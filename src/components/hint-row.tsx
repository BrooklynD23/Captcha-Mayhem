/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/components/hint-row.tsx
 *
 * A label with a highlighted box beside it. Originally an Expo template
 * "Try editing" hint. Nothing in the game screens imports it right now.
 */
import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';

// Props for HintRow. Both fields are optional and have defaults.
type HintRowProps = {
  // Label shown on the left.
  title?: string;
  // Content shown in the highlighted box on the right.
  hint?: ReactNode;
};

/**
 * Two-column row: a label on the left and a highlighted box on the right.
 *
 * @param props.title - Text on the left. Defaults to 'Try editing'.
 * @param props.hint - Content in the right-hand box. Defaults to the
 *   template path 'app/index.tsx'.
 * @returns The row View.
 */
export function HintRow({ title = 'Try editing', hint = 'app/index.tsx' }: HintRowProps) {
  return (
    <View style={styles.stepRow}>
      <ThemedText type="small">{title}</ThemedText>
      <ThemedView type="backgroundSelected" style={styles.codeSnippet}>
        <ThemedText themeColor="textSecondary">{hint}</ThemedText>
      </ThemedView>
    </View>
  );
}

// Layout styles for the row.
const styles = StyleSheet.create({
  // Puts the label and box side by side, spaced apart.
  stepRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  // Padding and rounded corners for the highlighted box.
  codeSnippet: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.half,
    paddingHorizontal: Spacing.two,
  },
});
