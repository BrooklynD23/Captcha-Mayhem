/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/app/index.tsx
 *
 * The game screen and home route (route: /). Shows the home card, then the
 * playable board with level, score, lives, and the optional timer. It owns
 * the game state; the grid itself is drawn by TileGrid, and the rules
 * (grid size, difficulty, scoring) live in game/round-logic.ts.
 */
// import { useSyncExternalStore, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TileGrid } from '@/components/tile-grid';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useSettings, VisionModeOptions } from '@/context/settings';
import { generateRound, scoreForLevel, type Round } from '@/game/round-logic';

import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

// Lives at the start of a game. A wrong tap costs one life.
const STARTING_LIVES = 3;
const TIME_LIMIT = 60; // seconds per game in timed mode
const MAX_GRID_SIZE = 420; // largest board size in pixels, so it fits big screens

// Unused for now. This was a client-only render guard: colors are random,
// so the board is drawn only on the client to avoid a server/client mismatch.
// Kept commented out in case the app is ever server-rendered on the web.
// const subscribe = () => () => {};
// function useIsClient() {
//   return useSyncExternalStore(
//     subscribe,
//     () => true,
//     () => false,
//   );
//}

/**
 * The game screen. Shows the home card before play, then the board, stats,
 * and game-over actions during play.
 *
 * @returns The screen for the active phase: home, playing, or game over.
 */
export default function GameScreen() {
  // Settings chosen on the Settings tab, plus whether they have loaded yet.
  const { visionMode, assist, timed, loaded } = useSettings();
  // True while this tab is on screen; the timer pauses when it is not.
  const isFocused = useIsFocused();
  // Measured size of the area the board can use, filled in by onLayout.
  const [boardArea, setBoardArea] = useState({ width: 0, height: 0 });
  // Room reserved under the board for the "Vision mode:" caption (0 if none).
  const visionLabelHeight = visionMode === 'standard' ? 0 : Spacing.three;
  // Largest square board that fits the measured area, with room left for
  // the caption and a gap.
  const gridWidth = Math.max(
    0,
    Math.min(
      boardArea.width,
      boardArea.height - visionLabelHeight - Spacing.three,
      MAX_GRID_SIZE,
    ),
  );

  // Current level (starts at 1, goes up on each correct tap).
  const [level, setLevel] = useState(1);
  // Points earned so far this game.
  const [score, setScore] = useState(0);
  // Lives left; the game ends at 0.
  const [lives, setLives] = useState(STARTING_LIVES);
  // Seconds left on the clock. Only counts down when the timer is on.
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  // The board being played: tile colors and the odd tile's position.
  // The initializer runs once, so the first board is ready on the first render.
  const [round, setRound] = useState<Round>(() => generateRound(1, visionMode, assist));
  // Message shown above the board (for example "Not that one!").
  const [feedback, setFeedback] = useState('Tap the tile that looks different');
  // False on the home card, true once the player has pressed Play.
  const [hasStarted, setHasStarted] = useState(false);

  // Start a new board whenever the vision mode or Assist Mode changes.
  // This also runs when saved settings finish loading at startup, because that
  // load changes these values.
  const [settingsKey, setSettingsKey] = useState(`${visionMode}-${assist}`);

  // Set state during render (React's documented pattern) so the board is
  // replaced right away instead of after one frame with the old colors.
  if (settingsKey !== `${visionMode}-${assist}`) {
    setSettingsKey(`${visionMode}-${assist}`);
    setRound(generateRound(level, visionMode, assist));
  }

  // Time is up only in timed mode; the game is over on time-up or no lives.
  const timeUp = timed && timeLeft <= 0;
  const gameOver = lives <= 0 || timeUp;

  // Count down once per second while a timed game is on screen.
  // Pauses on the Settings tab and after the game ends.
  const clockRunning = timed && loaded && hasStarted && isFocused && !gameOver;

  // Runs the one-second countdown while clockRunning is true.
  useEffect(() => {
    if (!clockRunning) {
      return;
    }

    const id = setInterval(() => setTimeLeft((t) => Math.max(t - 1, 0)), 1000);

    // Stop the interval when the clock pauses or the screen unmounts.
    return () => clearInterval(id);
  }, [clockRunning]);

  /**
   * Handles a tap on one tile. A tap on the odd tile advances the level and
   * scores points; any other tap costs a life.
   *
   * @param index - Position of the tapped tile, from 0 to gridSize² − 1.
   */
  function handleTilePress(index: number) {
    if (gameOver) {
      return;
    }

    // Correct tap: score, advance to the next level, and build the next board.
    if (index === round.oddIndex) {
      const next = level + 1;
      const points = scoreForLevel(level, assist);

      setScore((s) => s + points);
      setLevel(next);
      setRound(generateRound(next, visionMode, assist));
      setFeedback(`Nice Job! +${points}`);
    } else {
      // Wrong tap: lose a life. Warn that the game is over on the last life.
      setLives((l) => l - 1);
      setFeedback(lives - 1 <= 0 ? 'Game Over' : 'Not that one!');
    }
  }

  /**
   * Starts a fresh game from the Play button or Play again. Resets every
   * stat and enters the playing phase.
   */
  function restart() {
    setLevel(1);
    setScore(0);
    setLives(STARTING_LIVES);
    setTimeLeft(TIME_LIMIT);
    setRound(generateRound(1, visionMode, assist));
    setFeedback('Tap the tile that looks different');
    setHasStarted(true);
  }

  /**
   * Returns to the home card from the game-over screen. Resets the same stats
   * as restart(), but leaves the player on the home card instead of playing.
   */
  function goHome() {
    setLevel(1);
    setScore(0);
    setLives(STARTING_LIVES);
    setTimeLeft(TIME_LIMIT);
    setRound(generateRound(1, visionMode, assist));
    setFeedback('Tap the tile that looks different');
    setHasStarted(false);
  }

  // Display name of the current vision mode, for the caption under the board.
  const modeLabel = VisionModeOptions.find((o) => o.value === visionMode)?.label;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Title is shown only during play; the home card has its own heading. */}
        {hasStarted && <ThemedText type="subtitle">Color Clash</ThemedText>}

        {!hasStarted ? (
          // Home card: logo, tagline, and the Play button.
          <View style={styles.homeContent}>
            <View style={styles.homeCard}>
              <Image source={require('@/assets/images/ui/color-clash-logo.png')} style={styles.logo} resizeMode="contain" />
              <ThemedText type="smallBold" style={styles.gameTag}>COLOR PUZZLE</ThemedText>
              <ThemedText type="title" style={styles.homeTitle}>Find the odd tile</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.homeDescription}>
                Spot the difference before the clock runs out.
              </ThemedText>
              {/* Disabled until saved settings have loaded, so the game starts with the right mode. */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Play Color Clash"
                disabled={!loaded}
                onPress={restart}
                style={({ pressed }) => [styles.playButton, pressed && styles.pressed, !loaded && styles.disabled]}
              >
                <ThemedText type="smallBold" numberOfLines={1} style={styles.playButtonText}>
                  {loaded ? 'PLAY' : 'LOADING'}
                </ThemedText>
              </Pressable>
              <ThemedText type="small" themeColor="textSecondary" style={styles.helperText}>
                Tap the tile that looks different
              </ThemedText>
            </View>
          </View>
        ) : (
          // Playing: stats, feedback line, then board or game-over actions.
          <>
            <ThemedView type="backgroundElement" style={styles.stats}>
              <Stat label="Level" value={level} />
              <Stat label="Score" value={score} />
              <LifeStat lives={lives} />
              {/* The timer appears only in timed mode; it turns red in the last 10 seconds. */}
              {timed && (
                <Stat label="Time" value={`${timeLeft}s`} warn={timeLeft <= 10} />
              )}
            </ThemedView>

            <ThemedText themeColor="textSecondary" accessibilityLiveRegion="polite">
              {timeUp ? "Time's Up!" : feedback}
            </ThemedText>

            {/* The board measures the remaining space so it stays playable in portrait,
                landscape, and short windows. */}
            <View
              style={styles.boardArea}
              onLayout={({ nativeEvent }) => {
                // Only update state when the size actually changed.
                const { width: areaWidth, height: areaHeight } = nativeEvent.layout;
                setBoardArea((current) =>
                  current.width === areaWidth && current.height === areaHeight
                    ? current
                    : { width: areaWidth, height: areaHeight },
                );
              }}
            >
              {/* Board, loading placeholder, or game-over buttons, in that priority. */}
              {!loaded ? (
                <ThemedView style={[styles.boardPlaceholder, { width: gridWidth, height: gridWidth }]} />
              ) : gameOver ? (
                <View style={styles.gameOverActions}>
                  <Pressable onPress={restart} style={({ pressed }) => pressed && styles.pressed}>
                    <ThemedView type="backgroundSelected" style={styles.button}>
                      <ThemedText type="smallBold">Play again (score {score})</ThemedText>
                    </ThemedView>
                  </Pressable>
                  <Pressable onPress={goHome} style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}>
                    <Image source={require('@/assets/images/ui/home-icon.png')} style={styles.smallActionIcon} />
                    <ThemedText type="smallBold" themeColor="textSecondary">Home</ThemedText>
                  </Pressable>
                </View>
              ) : gridWidth > 0 ? (
                <TileGrid round={round} size={gridWidth} onTilePress={handleTilePress} />
              ) : null}

              {/* Reminder of the active mode, shown only when it is not Standard. */}
              {visionMode !== 'standard' && (
                <ThemedText type="small" themeColor="textSecondary">
                  Vision mode: {modeLabel}
                </ThemedText>
              )}
            </View>
          </>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

/**
 * One labeled stat box (Level, Score, or Time).
 *
 * @param label - Small caption shown above the value.
 * @param value - The number or text to show.
 * @param warn - When true, the value is underlined to signal urgency.
 * @returns A stat box with the caption and value.
 */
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

/**
 * The Lives stat box: one heart icon per starting life. Lost hearts are dimmed.
 *
 * @param lives - How many lives the player has left.
 * @returns A stat box showing a row of hearts.
 */
function LifeStat({ lives }: { lives: number }) {
  return (
    <ThemedView type="backgroundElement" style={styles.stat}>
      <ThemedText type="small" themeColor="textSecondary">Lives</ThemedText>
      <View style={styles.livesIcons} accessibilityLabel={`${Math.max(lives, 0)} lives remaining`}>
        {/* One heart per starting life; hearts past the remaining count are dimmed. */}
        {Array.from({ length: STARTING_LIVES }, (_, index) => (
          <Image
            key={index}
            source={require('@/assets/images/ui/heart-full.png')}
            style={[styles.heartIcon, index >= lives && styles.heartLost]}
          />
        ))}
      </View>
    </ThemedView>
  );
}

// Style sheet for the game screen. Spacing values come from the shared theme.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three, // clears the tab bar
    maxWidth: MaxContentWidth,
  },
  stats: {
    flexDirection: 'row',
    gap: Spacing.five,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.four,
  },
  boardArea: {
    flex: 1,
    minHeight: 0, // lets the area shrink below its content height on short screens
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  boardPlaceholder: {
    aspectRatio: 1, // keeps the placeholder square while the board loads
  },
  homeContent: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeCard: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    gap: Spacing.two,
  },
  homeTitle: {
    fontSize: 36,
    lineHeight: 42,
    textAlign: 'center',
  },
  gameTag: {
    color: '#3BAA5C', // brand green
    letterSpacing: 2,
  },
  logo: {
    width: '100%',
    maxWidth: 360,
    height: 130,
  },
  homeDescription: {
    maxWidth: 300,
    textAlign: 'center',
    marginBottom: Spacing.two,
  },
  playButton: {
    width: 220,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.five,
    borderRadius: Spacing.four,
    backgroundColor: '#3BAA5C', // brand green
    borderWidth: 2,
    borderColor: '#20543A', // darker green outline for a 3D look
  },
  playButtonText: {
    color: '#FFFDF5', // off-white, for contrast on the green button
    fontSize: 20,
  },
  helperText: {
    marginTop: Spacing.one,
  },
  disabled: {
    opacity: 0.6, // faded look while the Play button is not yet usable
  },
  stat: {
    alignItems: 'center',
  },
  warn: {
    fontSize: 18,
    textDecorationLine: 'underline', // marks the timer as urgent
  },
  button: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.five,
    borderRadius: Spacing.four,
  },
  gameOverActions: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  homeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  smallActionIcon: {
    width: 24,
    height: 24,
  },
  livesIcons: {
    flexDirection: 'row',
    gap: 2,
    height: 24,
    alignItems: 'center',
  },
  heartIcon: {
    width: 22,
    height: 22,
  },
  heartLost: {
    opacity: 0.22, // faded heart = a life already lost
  },
  pressed: {
    opacity: 0.7, // visual feedback while a button is held down
  },
});
