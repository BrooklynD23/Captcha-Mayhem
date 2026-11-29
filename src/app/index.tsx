import { useSyncExternalStore, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TileGrid } from '@/components/tile-grid';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useSettings, VisionModeOptions } from '@/context/settings';
import { generateRound, type Round } from '@/game/colors';

const STARTING_LIVES = 3;

// True in the browser/app, false during web server rendering. Colors are random,
// so the board is only drawn on the client to avoid a server/client mismatch.
const subscribe = () => () => {};
function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export default function GameScreen() {
  const { visionMode, assist } = useSettings();
  const { width } = useWindowDimensions();
  const isClient = useIsClient();
  const gridWidth = Math.min(width - Spacing.four * 2, 420);

  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [round, setRound] = useState<Round>(() => generateRound(1, visionMode, assist));
  const [feedback, setFeedback] = useState('Tap the tile that looks different');

  // Start a new board whenever the vision setting changes.
  const [settingsKey, setSettingsKey] = useState(`${visionMode}-${assist}`);
  if (settingsKey !== `${visionMode}-${assist}`) {
    setSettingsKey(`${visionMode}-${assist}`);
    setRound(generateRound(level, visionMode, assist));
  }

  const gameOver = lives <= 0;

  function handleTilePress(index: number) {
    if (gameOver) return;

    if (index === round.oddIndex) {
      const next = level + 1;
      setScore((s) => s + level);
      setLevel(next);
      setRound(generateRound(next, visionMode, assist));
      setFeedback('Nice! ✓');
    } else {
      setLives((l) => l - 1);
      setFeedback(lives - 1 <= 0 ? 'Game over' : 'Not that one ✗');
    }
  }

  function restart() {
    setLevel(1);
    setScore(0);
    setLives(STARTING_LIVES);
    setRound(generateRound(1, visionMode, assist));
    setFeedback('Tap the tile that looks different');
  }

  const modeLabel = VisionModeOptions.find((o) => o.value === visionMode)?.label;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="subtitle">Color Clash</ThemedText>

        <ThemedView type="backgroundElement" style={styles.stats}>
          <Stat label="Level" value={level} />
          <Stat label="Score" value={score} />
          <Stat label="Lives" value={'♥'.repeat(Math.max(lives, 0)) || '–'} />
        </ThemedView>

        <ThemedText themeColor="textSecondary" accessibilityLiveRegion="polite">
          {feedback}
        </ThemedText>

        {!isClient ? (
          <ThemedView style={styles.boardPlaceholder} />
        ) : gameOver ? (
          <Pressable onPress={restart} style={({ pressed }) => pressed && styles.pressed}>
            <ThemedView type="backgroundSelected" style={styles.button}>
              <ThemedText type="smallBold">Play again (score {score})</ThemedText>
            </ThemedView>
          </Pressable>
        ) : (
          <TileGrid round={round} size={gridWidth} onTilePress={handleTilePress} />
        )}

        {visionMode !== 'standard' && (
          <ThemedText type="small" themeColor="textSecondary">
            Vision mode: {modeLabel}
          </ThemedText>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <ThemedView type="backgroundElement" style={styles.stat}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  stats: {
    flexDirection: 'row',
    gap: Spacing.five,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.four,
  },
  // Fixed size (not based on window width) so the server and browser render it the same.
  boardPlaceholder: {
    width: '100%',
    maxWidth: 420,
    aspectRatio: 1,
  },
  stat: {
    alignItems: 'center',
  },
  button: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.five,
    borderRadius: Spacing.four,
  },
  pressed: {
    opacity: 0.7,
  },
});
