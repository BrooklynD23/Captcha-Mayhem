/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/game/round-logic.ts
 *
 * Game rules with no UI code: how big the grid is, how far apart the odd
 * tile's color is, how many points a level is worth, and how a single round
 * (base color + one odd tile) is generated. The game screen calls these
 * functions; they are pure except for Math.random().
 */
import type { VisionMode } from '@/context/settings';

/**
 * Hues (HSL degrees) that stay distinguishable for each kind of color vision.
 * Red–green colorblindness keeps the blue–yellow axis; tritanopia keeps red–cyan.
 */
const HUES: Record<VisionMode, number[]> = {
  standard: [0, 30, 55, 120, 175, 210, 265, 320],
  redGreen: [45, 55, 200, 220, 240],
  blueYellow: [0, 350, 180, 190],
  monochrome: [0],
};

/** One generated round, ready to be drawn by the TileGrid component. */
export type Round = {
  gridSize: number; // tiles per row (grid is gridSize × gridSize)
  base: string; // CSS hsl() color shared by every tile except the odd one
  odd: string; // CSS hsl() color of the single tile the player must find
  oddIndex: number; // position of the odd tile, 0 to gridSize² − 1
};

/** Grid grows from 2×2 up to 6×6 as the level rises. */
export function gridSizeForLevel(level: number) {
  // One extra row and column every 3 levels, capped at 6×6.
  return Math.min(2 + Math.floor((level - 1) / 3), 6);
}

/** How far (HSL lightness points) the odd tile differs. Shrinks each level. */
export function deltaForLevel(level: number, assist: boolean) {
  // Assist mode never lets the difference drop below 8 points (normal: 3),
  // so the odd tile stays easier to spot at high levels.
  const floor = assist ? 8 : 3;
  // Start at a 20-point difference and lose 1.5 points per level.
  return Math.max(floor, 20 - (level - 1) * 1.5);
}

/**
 * Points awarded for clearing a level.
 * Rewards advancement and larger boards without letting the score grow too
 * quickly. The smaller color differences are already represented by level.
 * Assist mode lowers the final reward without changing play.
 *
 * @param level - The level the player just cleared (starts at 1).
 * @param assist - True when Assist Mode was on for this round.
 * @returns Whole points, always at least 1.
 */
export function scoreForLevel(level: number, assist: boolean) {
  const gridSize = gridSizeForLevel(level);
  // Base of 10 points, plus 2 more for each level reached.
  const levelPoints = 10 + (level - 1) * 2;
  // Extra 5 points for each grid step above the 2×2 minimum.
  const gridPoints = (gridSize - 2) * 5;
  // Assist mode pays 80% of the normal reward.
  const assistMultiplier = assist ? 0.8 : 1;

  return Math.max(1, Math.round((levelPoints + gridPoints) * assistMultiplier));
}

/**
 * Picks one random item from a list.
 *
 * @param list - Non-empty array to choose from.
 * @returns A random element of `list`.
 */
function pick<T>(list: T[]) {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Builds a new round: a random base color, plus an odd tile that is a bit
 * darker or lighter (and, in standard mode, a bit different in hue).
 *
 * @param level - Current level; sets grid size and difficulty.
 * @param mode - Vision setting; controls which hues are allowed.
 * @param assist - True to use the larger minimum difference.
 * @returns The grid size, both tile colors, and the odd tile's index.
 */
export function generateRound(level: number, mode: VisionMode, assist = false): Round {
  const gridSize = gridSizeForLevel(level);
  const delta = deltaForLevel(level, assist);

  // Random base color: a hue from the allowed list, a saturation of 55–80%,
  // and a lightness of 35–65%. Monochrome has no saturation, so it stays gray.
  const hue = pick(HUES[mode]);
  const saturation = mode === 'monochrome' ? 0 : 55 + Math.random() * 25;
  const lightness = 35 + Math.random() * 30;

  // Move toward the middle so the odd tile never clips to pure black/white.
  const sign = lightness > 50 ? -1 : 1;

  // Every mode changes lightness, which nearly everyone can see.
  // Only standard mode also shifts hue, which colorblind players may miss.
  // The 0.6 scale makes the hue shift smaller than the lightness shift.
  const oddHue = mode === 'standard' ? hue + sign * delta * 0.6 : hue;
  const oddLightness = lightness + sign * delta;

  return {
    gridSize,
    base: `hsl(${hue}, ${saturation.toFixed(1)}%, ${lightness.toFixed(1)}%)`,
    odd: `hsl(${oddHue.toFixed(1)}, ${saturation.toFixed(1)}%, ${oddLightness.toFixed(1)}%)`,
    // Random tile index, from 0 up to the last cell of the grid.
    oddIndex: Math.floor(Math.random() * gridSize * gridSize),
  };
}
