import { createEmptyBoard, setSquarePiece } from '@/core/board/board';
import { positionToSquareId } from '@/core/board/coordinates';
import type { BoardDimensions, BoardSquare, BoardState, TileType } from '@/types/board';
import type { Piece, PieceColor, PieceType } from '@/types/chess';

export type BoardPresetId = 'standard-8x8' | 'mini-6x6' | 'grand-10x8' | 'portal-arena-8x8';

export interface BoardPreset {
  readonly id: BoardPresetId;
  readonly label: string;
  readonly dimensions: BoardDimensions;
  readonly isStandard: boolean;
}

export const BOARD_PRESETS: readonly BoardPreset[] = [
  {
    id: 'standard-8x8',
    label: 'Standard 8×8',
    dimensions: { files: 8, ranks: 8 },
    isStandard: true,
  },
  { id: 'mini-6x6', label: 'Mini 6×6', dimensions: { files: 6, ranks: 6 }, isStandard: false },
  { id: 'grand-10x8', label: 'Grand 10×8', dimensions: { files: 10, ranks: 8 }, isStandard: false },
  {
    id: 'portal-arena-8x8',
    label: 'Portal Arena 8×8',
    dimensions: { files: 8, ranks: 8 },
    isStandard: false,
  },
];

export interface ResizeResult {
  readonly board: BoardState;
  readonly evictedPieces: readonly Piece[];
}

export function setTileType(
  board: BoardState,
  squareId: string,
  tileType: TileType,
  accessible = tileType !== 'void',
): BoardState {
  const existing = board.squares[squareId];
  if (!existing) return board;
  const nextSquare: BoardSquare = {
    id: existing.id,
    position: existing.position,
    piece: existing.piece,
    accessible,
    tileType,
    ...(existing.portalTargetId !== undefined && tileType === 'portal'
      ? { portalTargetId: existing.portalTargetId }
      : {}),
  };
  return {
    dimensions: board.dimensions,
    squares: { ...board.squares, [squareId]: nextSquare },
  };
}

export function linkPortals(board: BoardState, squareA: string, squareB: string): BoardState {
  const a = board.squares[squareA];
  const b = board.squares[squareB];
  if (!a || !b) return board;
  return {
    dimensions: board.dimensions,
    squares: {
      ...board.squares,
      [squareA]: { ...a, accessible: true, tileType: 'portal', portalTargetId: squareB },
      [squareB]: { ...b, accessible: true, tileType: 'portal', portalTargetId: squareA },
    },
  };
}

export function resizeBoard(board: BoardState, nextDimensions: BoardDimensions): ResizeResult {
  const files = Math.max(4, Math.min(12, nextDimensions.files));
  const ranks = Math.max(4, Math.min(12, nextDimensions.ranks));
  const nextSquares: Record<string, BoardSquare> = {};
  const evictedPieces: Piece[] = [];

  for (let rank = 0; rank < ranks; rank += 1) {
    for (let file = 0; file < files; file += 1) {
      const id = positionToSquareId({ file, rank });
      const prev = board.squares[id];
      if (prev) {
        nextSquares[id] = {
          ...prev,
          ...(prev.portalTargetId !== undefined && prev.tileType === 'portal'
            ? { portalTargetId: prev.portalTargetId }
            : {}),
        };
      } else {
        nextSquares[id] = {
          id,
          position: { file, rank },
          accessible: true,
          tileType: 'normal',
          piece: null,
        };
      }
    }
  }

  for (const prev of Object.values(board.squares)) {
    if (prev.position.file >= files || prev.position.rank >= ranks) {
      if (prev.piece) evictedPieces.push(prev.piece);
    }
  }

  // Clear dangling portal links pointing outside the resized board
  for (const [id, sq] of Object.entries(nextSquares)) {
    if (sq.portalTargetId && !nextSquares[sq.portalTargetId]) {
      nextSquares[id] = {
        id: sq.id,
        position: sq.position,
        accessible: sq.accessible,
        tileType: 'normal',
        piece: sq.piece,
      };
    }
  }

  return {
    board: { dimensions: { files, ranks }, squares: nextSquares },
    evictedPieces,
  };
}

function placeRow(
  board: BoardState,
  rank: number,
  color: PieceColor,
  types: readonly PieceType[],
): BoardState {
  let next = board;
  types.forEach((type, file) => {
    const id = positionToSquareId({ file, rank });
    next = setSquarePiece(next, id, { id: `${color}-${type}-${id}`, color, type });
  });
  return next;
}

export function buildPresetBoard(presetId: BoardPresetId): BoardState {
  switch (presetId) {
    case 'mini-6x6': {
      let board = createEmptyBoard({ files: 6, ranks: 6 });
      const back: PieceType[] = ['r', 'n', 'q', 'k', 'b', 'r'];
      const pawns: PieceType[] = ['p', 'p', 'p', 'p', 'p', 'p'];
      board = placeRow(board, 0, 'w', back);
      board = placeRow(board, 1, 'w', pawns);
      board = placeRow(board, 4, 'b', pawns);
      board = placeRow(board, 5, 'b', back);
      board = setTileType(board, 'c3', 'ice');
      board = setTileType(board, 'd4', 'fire');
      return board;
    }
    case 'grand-10x8': {
      let board = createEmptyBoard({ files: 10, ranks: 8 });
      const back: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'q', 'b', 'n', 'r', 'r'];
      const pawns: PieceType[] = ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'];
      board = placeRow(board, 0, 'w', back);
      board = placeRow(board, 1, 'w', pawns);
      board = placeRow(board, 6, 'b', pawns);
      board = placeRow(board, 7, 'b', back);
      board = setTileType(board, 'e4', 'fire');
      board = setTileType(board, 'f5', 'ice');
      return board;
    }
    case 'portal-arena-8x8': {
      let board = createEmptyBoard({ files: 8, ranks: 8 });
      const back: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
      const pawns: PieceType[] = ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'];
      board = placeRow(board, 0, 'w', back);
      board = placeRow(board, 1, 'w', pawns);
      board = placeRow(board, 6, 'b', pawns);
      board = placeRow(board, 7, 'b', back);
      board = linkPortals(board, 'a4', 'h5');
      board = setTileType(board, 'd4', 'void', false);
      board = setTileType(board, 'e5', 'void', false);
      board = setTileType(board, 'e4', 'fire');
      board = setTileType(board, 'd5', 'ice');
      return board;
    }
    case 'standard-8x8':
    default: {
      let board = createEmptyBoard({ files: 8, ranks: 8 });
      const back: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
      const pawns: PieceType[] = ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'];
      board = placeRow(board, 0, 'w', back);
      board = placeRow(board, 1, 'w', pawns);
      board = placeRow(board, 6, 'b', pawns);
      board = placeRow(board, 7, 'b', back);
      return board;
    }
  }
}
