import type { BoardDimensions, BoardSquare, BoardState } from '@/types/board';
import type { Piece } from '@/types/chess';
import { positionToSquareId } from '@/core/board/coordinates';

export function createEmptyBoard(dimensions: BoardDimensions): BoardState {
  const squares: Record<string, BoardSquare> = {};
  for (let rank = 0; rank < dimensions.ranks; rank += 1) {
    for (let file = 0; file < dimensions.files; file += 1) {
      const id = positionToSquareId({ file, rank });
      squares[id] = {
        id,
        position: { file, rank },
        accessible: true,
        piece: null,
      };
    }
  }
  return { dimensions, squares };
}

export function setSquarePiece(
  board: BoardState,
  squareId: string,
  piece: Piece | null,
): BoardState {
  const existing = board.squares[squareId];
  if (!existing) {
    throw new Error(`Square "${squareId}" is outside the current board.`);
  }
  return {
    dimensions: board.dimensions,
    squares: {
      ...board.squares,
      [squareId]: {
        ...existing,
        piece,
      },
    },
  };
}

export function getSquare(board: BoardState, squareId: string): BoardSquare | undefined {
  return board.squares[squareId];
}

export function listSquaresTopDown(board: BoardState): readonly BoardSquare[] {
  const ordered: BoardSquare[] = [];
  for (let rank = board.dimensions.ranks - 1; rank >= 0; rank -= 1) {
    for (let file = 0; file < board.dimensions.files; file += 1) {
      const id = positionToSquareId({ file, rank });
      const square = board.squares[id];
      if (square) ordered.push(square);
    }
  }
  return ordered;
}
