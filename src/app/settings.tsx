import { Pressable, ScrollView, StyleSheet, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useSettings, VisionModeOptions } from '@/context/settings';

export default function SettingsScreen() {
  const { visionMode, setVisionMode, assist, setAssist, timed, setTimed } = useSettings();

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
