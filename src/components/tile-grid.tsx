import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { Round } from '@/game/round-logic';

type Props = {
  round: Round;
  size: number; // total width/height of the grid in px
  onTilePress: (index: number) => void;
};

export function TileGrid({ round, size, onTilePress }: Props) {
  const gap = Spacing.two;
  const tile = (size - gap * (round.gridSize - 1)) / round.gridSize;
  const count = round.gridSize * round.gridSize;

  return (
    <View style={[styles.grid, { width: size, height: size, gap }]}>
      {Array.from({ length: round.gridSize }, (_, row) => (
        <View key={row} style={[styles.row, { gap }]}>
          {Array.from({ length: round.gridSize }, (_, column) => {
            const i = row * round.gridSize + column;

            return (
              <Pressable
                key={i}
                onPress={() => onTilePress(i)}
                // Same label for every tile so screen readers don't reveal the answer.
                accessibilityRole="button"
                accessibilityLabel={`Tile ${i + 1} of ${count}`}
                style={({ pressed }) => [
                  styles.tile,
                  {
                    width: tile,
                    height: tile,
                    backgroundColor: i === round.oddIndex ? round.odd : round.base,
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

const styles = StyleSheet.create({
  grid: {
    alignSelf: 'center',
    flexShrink: 0,
    justifyContent: 'space-between',
  },
  row: {
    flexDirection: 'row',
    flexShrink: 0,
  },
  tile: {
    borderRadius: Spacing.two,
  },
});
