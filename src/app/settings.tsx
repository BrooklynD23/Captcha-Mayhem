/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/app/settings.tsx
 *
 * The Settings tab (route: /settings). Lets the player pick a color-vision
 * mode, and turn the timer and Assist Mode on or off. Changes are saved by
 * the settings context, so the game screen picks them up right away.
 */
import { Pressable, ScrollView, StyleSheet, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useSettings, VisionModeOptions } from '@/context/settings';

/**
 * Settings screen: vision-mode radio list, then gameplay switches.
 *
 * @returns The rendered settings page.
 */
export default function SettingsScreen() {
  // Current values and their setters, from the settings context.
  const { visionMode, setVisionMode, assist, setAssist, timed, setTimed } = useSettings();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="subtitle">Settings</ThemedText>

          {/* Section 1: color vision. Each option is a radio-style row. */}
          <ThemedText type="smallBold">Color vision</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Picks colors you can tell apart and makes the odd tile differ by brightness only.
          </ThemedText>

          {VisionModeOptions.map((option) => {
            // Highlight the row that matches the saved vision mode.
            const selected = option.value === visionMode;
            return (
              <Pressable
                key={option.value}
                onPress={() => setVisionMode(option.value)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                style={({ pressed }) => pressed && styles.pressed}>
                <ThemedView
                  type={selected ? 'backgroundSelected' : 'backgroundElement'}
                  style={styles.option}>
                  {/* The dot is the visible "selected" marker besides the color. */}
                  <ThemedText type="smallBold">
                    {selected ? '● ' : '○ '}
                    {option.label}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {option.description}
                  </ThemedText>
                </ThemedView>
              </Pressable>
            );
          })}

          {/* Section 2: gameplay switches. */}
          <ThemedText type="smallBold" style={styles.sectionTitle}>
            Gameplay
          </ThemedText>

          <SwitchRow
            title="Timer"
            description="60 Seconds Per Game. Turn off to play at your own pace."
            value={timed}
            onValueChange={setTimed}
          />
          <SwitchRow
            title="Assist Mode"
            description="Keeps the Odd Tile easier to spot at high levels"
            value={assist}
            onValueChange={setAssist}
          />
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

/**
 * One labeled on/off switch with a description underneath.
 *
 * @param title - Short bold label; also the switch's accessibility label.
 * @param description - Smaller text explaining what the switch does.
 * @param value - Whether the switch is currently on.
 * @param onValueChange - Called with the new on/off value when toggled.
 * @returns A row with the text on the left and the switch on the right.
 */
function SwitchRow({
    title,
    description,
    value,
    onValueChange,
}: {
    title: string;
    description: string;
    value: boolean;
    onValueChange: (on: boolean) => void;
}) {
    return (
        <ThemedView type="backgroundElement" style={[styles.option, styles.row]}>
            <ThemedView type="backgroundElement" style={styles.rowText}>
                <ThemedText type="smallBold">{title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                    {description}
                </ThemedText>
            </ThemedView>
            <Switch value={value} onValueChange={onValueChange} accessibilityLabel={title} />
        </ThemedView>
    );
}

// Style sheet for this screen. Spacing values come from the shared theme.
const styles = StyleSheet.create({
  sectionTitle: {
    marginTop: Spacing.three,
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth, // keeps lines readable on wide screens
  },
  content: {
    gap: Spacing.three,
    padding: Spacing.four,
    paddingTop: Spacing.six,
    paddingBottom: BottomTabInset + Spacing.three, // clears the tab bar
  },
  option: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.half,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  rowText: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7, // visual feedback while a row is held down
  },
});
