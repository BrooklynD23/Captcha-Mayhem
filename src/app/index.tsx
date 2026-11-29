// import { useSyncExternalStore, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TileGrid } from '@/components/tile-grid';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useSettings, VisionModeOptions } from '@/context/settings';
import { generateRound, type Round } from '@/game/colors';

import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

const STARTING_LIVES = 3;
const TIME_LIMIT = 60;      // seconds per game in timed mode

// True in the browser/app, false during web server rendering. Colors are random,
// // so the board is only drawn on the client to avoid a server/client mismatch.
// const subscribe = () => () => {};
// function useIsClient() {
//   return useSyncExternalStore(
//     subscribe,
//     () => true,
//     () => false,
//   );
//}

export default function GameScreen() {
  const { visionMode, assist, timed, loaded } = useSettings();
  const isFocused = useIsFocused();
  const { width } = useWindowDimensions();
  const gridWidth = Math.min(width - Spacing.four * 2, 420);

  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [round, setRound] = useState<Round>(() => generateRound(1, visionMode, assist));
  const [feedback, setFeedback] = useState('Tap the tile that looks different');

  // Start a new board whenever the vision setting changes.
  // (including when saved settings finish loading at startup).
  const [settingsKey, setSettingsKey] = useState(`${visionMode}-${assist}`);

  if (settingsKey !== `${visionMode}-${assist}`) {
    setSettingsKey(`${visionMode}-${assist}`);
    setRound(generateRound(level, visionMode, assist));
  }

  const timeUp = timed && timeLeft <= 0;
  const gameOver = lives <= 0 || timeUp;

  // Count down once per second while a timed game is on screen.
  // Pauses on the Settings tab and after the game ends.
  const clockRunning = timed && loaded && isFocused && !gameOver;
  
  useEffect(() => {
    if (!clockRunning) {
      return;
    }

    const id = setInterval(() => setTimeLeft((t) => Math.max(t - 1, 0)), 1000);

    return () => clearInterval(id);
  }, [clockRunning]);

  function handleTilePress(index: number) {
    if (gameOver) {
      return;
    }

    if (index === round.oddIndex) {
      const next = level + 1;

      setScore((s) => s + level);
      setLevel(next);
      setRound(generateRound(next, visionMode, assist));
      setFeedback('Nice Job!');
    } else {
      setLives((l) => l - 1);
      setFeedback(lives - 1 <= 0 ? 'Game Over' : 'Not that one!');
    }
  }

  function restart() {
    setLevel(1);
    setScore(0);
    setLives(STARTING_LIVES);
    setTimeLeft(TIME_LIMIT);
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
          {timed && (
            <Stat label="Time" value={`${timeLeft}s`} warn={timeLeft <= 10} />
          )}
        </ThemedView>

        <ThemedText themeColor="textSecondary" accessibilityLiveRegion="polite">
          {timeUp ? "Time's Up!" : feedback}
        </ThemedText>
        
        {/* Saved settings load on the device, so the board waits for them. This also
           keeps the web server render (which cannot read them) free of random colors. */}
        {!loaded ? (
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

function Stat({ 
  label, 
  value, 
  warn = false, 
}: { 
  label: string; 
  value: string | number,
  warn?: boolean; 
}) {
  return (
    <ThemedView type="backgroundElement" style={styles.stat}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={warn && styles.warn}>
        {value}
      </ThemedText>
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
  warn: {
    fontSize: 18,
    textDecorationLine: 'underline',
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
