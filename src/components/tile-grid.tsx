/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/components/tile-grid.tsx
 *
 * Draws one round as a square grid of tiles. One tile is the "odd" color.
 * Tapping a tile reports its index so the game can score the guess.
 */
import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { Round } from '@/game/round-logic';

// Props for TileGrid.
type Props = {
  // The round to draw: grid size, the two colors, and the odd tile's index.
  round: Round;
  // Total width and height of the grid, in px.
  size: number;
  // Called with the tapped tile's index, from 0 to gridSize squared, minus 1.
  onTilePress: (index: number) => void;
};

/**
 * Square grid of tiles for one round.
 *
 * @param props.round - The round to draw.
 * @param props.size - Width and height of the grid, in px.
 * @param props.onTilePress - Called with the index of a tapped tile.
 * @returns The grid View.
 */
export function TileGrid({ round, size, onTilePress }: Props) {
  // Space between tiles, in px. Each row uses the same gap.
  const gap = Spacing.two;
  // Side length of one square tile. Subtracts the gaps so the grid fits `size`.
  const tile = (size - gap * (round.gridSize - 1)) / round.gridSize;
  // Total tile count. Used in the accessibility label.
  const count = round.gridSize * round.gridSize;

  return (
    <View style={[styles.grid, { width: size, height: size, gap }]}>
      {/* One View per row. */}
      {Array.from({ length: round.gridSize }, (_, row) => (
        <View key={row} style={[styles.row, { gap }]}>
          {/* One Pressable per column, which is one tile. */}
          {Array.from({ length: round.gridSize }, (_, column) => {
            // Flat index of this tile, counting left to right, top to bottom.
            const tileIndex = row * round.gridSize + column;

            return (
              <Pressable
                key={tileIndex}
                onPress={() => onTilePress(tileIndex)}
                // Same label for every tile so screen readers don't reveal
                // which tile is the odd one.
                accessibilityRole="button"
                accessibilityLabel={`Tile ${tileIndex + 1} of ${count}`}
                style={({ pressed }) => [
                  styles.tile,
                  {
                    width: tile,
                    height: tile,
                    // The odd tile gets the odd color; the rest use base.
                    backgroundColor: tileIndex === round.oddIndex ? round.odd : round.base,
                    // Briefly fades the tile while it is pressed.
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

// Layout styles for the grid.
const styles = StyleSheet.create({
  // Square container. shrink is off so the grid keeps its size.
  grid: {
    alignSelf: 'center',
    flexShrink: 0,
    justifyContent: 'space-between',
  },
  // One row of tiles, laid out left to right.
  row: {
    flexDirection: 'row',
    flexShrink: 0,
  },
  // Rounded corners for each tile.
  tile: {
    borderRadius: Spacing.two,
  },
});
