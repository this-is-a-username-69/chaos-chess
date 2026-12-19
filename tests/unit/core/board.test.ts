import { describe, expect, it } from 'vitest';
import {
  createEmptyBoard,
  getSquare,
  listSquaresTopDown,
  setSquarePiece,
} from '@/core/board/board';
import {
  isWithinBounds,
  positionToSquareId,
  squareIdToPosition,
  STANDARD_BOARD_DIMENSIONS,
} from '@/core/board/coordinates';

describe('Board abstraction', () => {
  it('converts coordinates and validates bounds', () => {
    expect(positionToSquareId({ file: 0, rank: 0 })).toBe('a1');
    expect(positionToSquareId({ file: 7, rank: 7 })).toBe('h8');
    expect(squareIdToPosition('e4')).toEqual({ file: 4, rank: 3 });
    expect(squareIdToPosition('invalid')).toBeNull();
    expect(isWithinBounds({ file: 9, rank: 0 }, { files: 10, ranks: 6 })).toBe(true);
    expect(isWithinBounds({ file: 8, rank: 0 }, STANDARD_BOARD_DIMENSIONS)).toBe(false);
  });

  it('creates boards with arbitrary dimensions without hardcoding 64 squares', () => {
    const board = createEmptyBoard({ files: 10, ranks: 6 });
    expect(Object.keys(board.squares)).toHaveLength(60);
    expect(getSquare(board, 'j6')?.accessible).toBe(true);
    expect(listSquaresTopDown(board)[0]?.id).toBe('a6');
  });

  it('updates squares immutably', () => {
    const initial = createEmptyBoard({ files: 4, ranks: 4 });
    const updated = setSquarePiece(initial, 'b2', { id: 'w-p-1', color: 'w', type: 'p' });
    expect(getSquare(initial, 'b2')?.piece).toBeNull();
    expect(getSquare(updated, 'b2')?.piece?.type).toBe('p');
  });
});
