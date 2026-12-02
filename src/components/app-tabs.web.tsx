/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/components/app-tabs.web.tsx
 *
 * Web version of the tab bar. Web has no native tab bar, so this draws a
 * floating header with the "Color Clash" title and the Play and Settings
 * buttons. The native build uses app-tabs.tsx.
 */
import {
  TabList,
  TabListProps,
  Tabs,
  TabSlot,
  TabTrigger,
  TabTriggerSlotProps,
} from 'expo-router/ui';
import { Pressable, StyleSheet, useColorScheme, View } from 'react-native';

import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

/**
 * Web tab layout: the current screen fills the page and the custom tab
 * list floats above it.
 *
 * @returns The Tabs element that wires the slot and the tab list together.
 */
export default function AppTabs() {
  return (
    <Tabs>
      {/* The active screen renders here. */}
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          {/* href must match a route in src/app/. */}
          <TabTrigger name="home" href="/" asChild>
            <TabButton>Play</TabButton>
          </TabTrigger>
          <TabTrigger name="settings" href="/settings" asChild>
            <TabButton>Settings</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

/**
 * One tab button. The focused tab gets a brighter background and text.
 *
 * @param props.children - The label text, for example "Play".
 * @param props.isFocused - True when this is the active tab.
 * @param props - Remaining trigger props, such as press handlers, spread
 *   onto the Pressable.
 * @returns A pressable pill with the label inside.
 */
export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView
        type={isFocused ? 'backgroundSelected' : 'backgroundElement'}
        style={styles.tabButtonView}>
        <ThemedText type="small" themeColor={isFocused ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

/**
 * Floating header bar that holds the brand title and the tab buttons.
 *
 * @param props - Tab list props from expo-router. Its children are the
 *   tab triggers, and they are rendered inside the bar.
 * @returns The header View.
 */
export function CustomTabList(props: TabListProps) {
  // Same scheme lookup as app-tabs.tsx: anything not 'dark' is light.
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <View {...props} style={styles.tabListContainer}>
      <ThemedView type="backgroundElement" style={styles.innerContainer}>
        <ThemedText type="smallBold" style={styles.brandText}>
          Color Clash
        </ThemedText>

        {props.children}
      </ThemedView>
    </View>
  );
}

// Styles for the floating web header.
const styles = StyleSheet.create({
  // Full-width row that centers the header bar.
  tabListContainer: {
    position: 'absolute',
    width: '100%',
    padding: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  // The header bar. Capped at MaxContentWidth so it stays readable on wide
  // screens.
  innerContainer: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.five,
    borderRadius: Spacing.five,
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
  },
  // Pushes the buttons to the right, away from the brand title.
  brandText: {
    marginRight: 'auto',
  },
  // Dims a tab button while it is pressed.
  pressed: {
    opacity: 0.7,
  },
  // Padding inside each tab button.
  tabButtonView: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  // Not referenced in this file; kept from the Expo template.
  externalPressable: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.one,
    marginLeft: Spacing.three,
  },
});
