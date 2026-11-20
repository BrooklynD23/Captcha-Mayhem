import { Pressable, ScrollView, StyleSheet, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useSettings, VisionModeOptions } from '@/context/settings';

export default function SettingsScreen() {
  const { visionMode, setVisionMode, assist, setAssist } = useSettings();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="subtitle">Settings</ThemedText>

          <ThemedText type="smallBold">Color vision</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Picks colors you can tell apart and makes the odd tile differ by brightness only.
          </ThemedText>

          {VisionModeOptions.map((option) => {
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

          <ThemedView type="backgroundElement" style={[styles.option, styles.row]}>
            <ThemedView type="backgroundElement" style={styles.rowText}>
              <ThemedText type="smallBold">Assist mode</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Keeps the odd tile easier to spot at high levels
              </ThemedText>
            </ThemedView>
            <Switch value={assist} onValueChange={setAssist} accessibilityLabel="Assist mode" />
          </ThemedView>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
  },
  content: {
    gap: Spacing.three,
    padding: Spacing.four,
    paddingTop: Spacing.six,
    paddingBottom: BottomTabInset + Spacing.three,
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
    opacity: 0.7,
  },
});
