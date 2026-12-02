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

const STARTING_LIVES = 3;
const TIME_LIMIT = 60;      // seconds per game in timed mode
const MAX_GRID_SIZE = 420;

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
  const [boardArea, setBoardArea] = useState({ width: 0, height: 0 });
  const visionLabelHeight = visionMode === 'standard' ? 0 : Spacing.three;
  const gridWidth = Math.max(
    0,
    Math.min(
      boardArea.width,
      boardArea.height - visionLabelHeight - Spacing.three,
      MAX_GRID_SIZE,
    ),
  );

  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [round, setRound] = useState<Round>(() => generateRound(1, visionMode, assist));
  const [feedback, setFeedback] = useState('Tap the tile that looks different');
  const [hasStarted, setHasStarted] = useState(false);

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
  const clockRunning = timed && loaded && hasStarted && isFocused && !gameOver;
  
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
      const points = scoreForLevel(level, assist);

      setScore((s) => s + points);
      setLevel(next);
      setRound(generateRound(next, visionMode, assist));
      setFeedback(`Nice Job! +${points}`);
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
    setHasStarted(true);
  }

  function goHome() {
    setLevel(1);
    setScore(0);
    setLives(STARTING_LIVES);
    setTimeLeft(TIME_LIMIT);
    setRound(generateRound(1, visionMode, assist));
    setFeedback('Tap the tile that looks different');
    setHasStarted(false);
  }

  const modeLabel = VisionModeOptions.find((o) => o.value === visionMode)?.label;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {hasStarted && <ThemedText type="subtitle">Color Clash</ThemedText>}

        {!hasStarted ? (
          <View style={styles.homeContent}>
            <View style={styles.homeCard}>
              <Image source={require('@/assets/images/ui/color-clash-logo.png')} style={styles.logo} resizeMode="contain" />
              <ThemedText type="smallBold" style={styles.gameTag}>COLOR PUZZLE</ThemedText>
              <ThemedText type="title" style={styles.homeTitle}>Find the odd tile</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.homeDescription}>
                Spot the difference before the clock runs out.
              </ThemedText>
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
          <>
            <ThemedView type="backgroundElement" style={styles.stats}>
              <Stat label="Level" value={level} />
              <Stat label="Score" value={score} />
              <LifeStat lives={lives} />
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
                const { width: areaWidth, height: areaHeight } = nativeEvent.layout;
                setBoardArea((current) =>
                  current.width === areaWidth && current.height === areaHeight
                    ? current
                    : { width: areaWidth, height: areaHeight },
                );
              }}
            >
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

function LifeStat({ lives }: { lives: number }) {
  return (
    <ThemedView type="backgroundElement" style={styles.stat}>
      <ThemedText type="small" themeColor="textSecondary">Lives</ThemedText>
      <View style={styles.livesIcons} accessibilityLabel={`${Math.max(lives, 0)} lives remaining`}>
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
  boardArea: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  boardPlaceholder: {
    aspectRatio: 1,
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
    color: '#3BAA5C',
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
    backgroundColor: '#3BAA5C',
    borderWidth: 2,
    borderColor: '#20543A',
  },
  playButtonText: {
    color: '#FFFDF5',
    fontSize: 20,
  },
  helperText: {
    marginTop: Spacing.one,
  },
  disabled: {
    opacity: 0.6,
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
    opacity: 0.22,
  },
  pressed: {
    opacity: 0.7,
  },
});
