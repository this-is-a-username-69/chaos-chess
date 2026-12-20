import { isWithinBounds, positionToSquareId } from '@/core/board/coordinates';
import type { BoardSquare, BoardState } from '@/types/board';
import type { LegalMove, Piece, PieceColor } from '@/types/chess';

const ROOK_DIRS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

const BISHOP_DIRS: ReadonlyArray<readonly [number, number]> = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

const KNIGHT_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

function isAccessible(square: BoardSquare | undefined): square is BoardSquare {
  return square !== undefined && square.accessible && square.tileType !== 'void';
}

function addSlidingMoves(
  board: BoardState,
  from: BoardSquare,
  piece: Piece,
  dirs: ReadonlyArray<readonly [number, number]>,
  out: LegalMove[],
): void {
  for (const [df, dr] of dirs) {
    let f = from.position.file + df;
    let r = from.position.rank + dr;
    while (isWithinBounds({ file: f, rank: r }, board.dimensions)) {
      const targetId = positionToSquareId({ file: f, rank: r });
      const target = board.squares[targetId];
      if (!isAccessible(target)) break;

      if (!target.piece) {
        out.push({
          from: from.id,
          to: targetId,
          san: `${piece.type.toUpperCase()}${targetId}`,
          flags: 'n',
          isCapture: false,
        });
      } else {
        if (target.piece.color !== piece.color) {
          out.push({
            from: from.id,
            to: targetId,
            san: `${piece.type.toUpperCase()}x${targetId}`,
            flags: 'c',
            isCapture: true,
          });
        }
        break;
      }

      f += df;
      r += dr;
    }
  }
}

export function generateDynamicMoves(
  board: BoardState,
  turn: PieceColor,
  fromSquareId?: string,
): readonly LegalMove[] {
  const moves: LegalMove[] = [];
  const candidates = fromSquareId
    ? board.squares[fromSquareId]
      ? [board.squares[fromSquareId]]
      : []
    : Object.values(board.squares);

  for (const square of candidates) {
    const piece = square.piece;
    if (!piece || piece.color !== turn || !isAccessible(square)) continue;

    switch (piece.type) {
      case 'r':
        addSlidingMoves(board, square, piece, ROOK_DIRS, moves);
        break;
      case 'b':
        addSlidingMoves(board, square, piece, BISHOP_DIRS, moves);
        break;
      case 'q':
        addSlidingMoves(board, square, piece, [...ROOK_DIRS, ...BISHOP_DIRS], moves);
        break;
      case 'n': {
        for (const [df, dr] of KNIGHT_OFFSETS) {
          const pos = { file: square.position.file + df, rank: square.position.rank + dr };
          if (!isWithinBounds(pos, board.dimensions)) continue;
          const targetId = positionToSquareId(pos);
          const target = board.squares[targetId];
          if (!isAccessible(target) || target.piece?.color === piece.color) continue;
          const isCapture = target.piece !== null;
          moves.push({
            from: square.id,
            to: targetId,
            san: `N${isCapture ? 'x' : ''}${targetId}`,
            flags: isCapture ? 'c' : 'n',
            isCapture,
          });
        }
        break;
      }
      case 'k': {
        for (const [df, dr] of [...ROOK_DIRS, ...BISHOP_DIRS]) {
          const pos = { file: square.position.file + df, rank: square.position.rank + dr };
          if (!isWithinBounds(pos, board.dimensions)) continue;
          const targetId = positionToSquareId(pos);
          const target = board.squares[targetId];
          if (!isAccessible(target) || target.piece?.color === piece.color) continue;
          const isCapture = target.piece !== null;
          moves.push({
            from: square.id,
            to: targetId,
            san: `K${isCapture ? 'x' : ''}${targetId}`,
            flags: isCapture ? 'c' : 'n',
            isCapture,
          });
        }
        break;
      }
      case 'p': {
        const dir = piece.color === 'w' ? 1 : -1;
        const startRank = piece.color === 'w' ? 1 : board.dimensions.ranks - 2;
        const oneStep = { file: square.position.file, rank: square.position.rank + dir };
        if (isWithinBounds(oneStep, board.dimensions)) {
          const oneId = positionToSquareId(oneStep);
          const oneSq = board.squares[oneId];
          if (isAccessible(oneSq) && !oneSq.piece) {
            moves.push({ from: square.id, to: oneId, san: oneId, flags: 'n', isCapture: false });
            const twoStep = { file: square.position.file, rank: square.position.rank + dir * 2 };
            if (square.position.rank === startRank && isWithinBounds(twoStep, board.dimensions)) {
              const twoId = positionToSquareId(twoStep);
              const twoSq = board.squares[twoId];
              if (isAccessible(twoSq) && !twoSq.piece) {
                moves.push({
                  from: square.id,
                  to: twoId,
                  san: twoId,
                  flags: 'b',
                  isCapture: false,
                });
              }
            }
          }
        }
        for (const df of [-1, 1]) {
          const capPos = { file: square.position.file + df, rank: square.position.rank + dir };
          if (!isWithinBounds(capPos, board.dimensions)) continue;
          const capId = positionToSquareId(capPos);
          const capSq = board.squares[capId];
          if (isAccessible(capSq) && capSq.piece && capSq.piece.color !== piece.color) {
            moves.push({
              from: square.id,
              to: capId,
              san: `${square.id[0] ?? 'p'}x${capId}`,
              flags: 'c',
              isCapture: true,
            });
          }
        }
        break;
      }
    }
  }

  return moves;
}
