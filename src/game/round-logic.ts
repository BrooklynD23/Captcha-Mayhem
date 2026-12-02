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

export type Round = {
  gridSize: number; // tiles per row (grid is gridSize × gridSize)
  base: string;
  odd: string;
  oddIndex: number;
};

/** Grid grows from 2×2 up to 6×6 as the level rises. */
export function gridSizeForLevel(level: number) {
  return Math.min(2 + Math.floor((level - 1) / 3), 6);
}

/** How different (in HSL lightness points) the odd tile is. Shrinks each level. */
export function deltaForLevel(level: number, assist: boolean) {
  const floor = assist ? 8 : 3;
  return Math.max(floor, 20 - (level - 1) * 1.5);
}

/**
 * Points awarded for clearing a level.
 * Rewards advancement and larger boards without letting the score grow too
 * quickly. The smaller color differences are already represented by level.
 * Assist mode lowers the final reward without changing play.
 */
export function scoreForLevel(level: number, assist: boolean) {
  const gridSize = gridSizeForLevel(level);
  const levelPoints = 10 + (level - 1) * 2;
  const gridPoints = (gridSize - 2) * 5;
  const assistMultiplier = assist ? 0.8 : 1;

  return Math.max(1, Math.round((levelPoints + gridPoints) * assistMultiplier));
}

function pick<T>(list: T[]) {
  return list[Math.floor(Math.random() * list.length)];
}

export function generateRound(level: number, mode: VisionMode, assist = false): Round {
  const gridSize = gridSizeForLevel(level);
  const delta = deltaForLevel(level, assist);

  const h = pick(HUES[mode]);
  const s = mode === 'monochrome' ? 0 : 55 + Math.random() * 25;
  const l = 35 + Math.random() * 30;

  // Move toward the middle so the odd tile never clips to pure black/white.
  const sign = l > 50 ? -1 : 1;

  // Every mode changes lightness, which nearly everyone can see.
  // Only standard mode also shifts hue, which colorblind players may miss.
  const oddHue = mode === 'standard' ? h + sign * delta * 0.6 : h;
  const oddLightness = l + sign * delta;

  return {
    gridSize,
    base: `hsl(${h}, ${s.toFixed(1)}%, ${l.toFixed(1)}%)`,
    odd: `hsl(${oddHue.toFixed(1)}, ${s.toFixed(1)}%, ${oddLightness.toFixed(1)}%)`,
    oddIndex: Math.floor(Math.random() * gridSize * gridSize),
  };
}
