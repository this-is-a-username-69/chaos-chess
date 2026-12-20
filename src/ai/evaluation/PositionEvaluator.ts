import type { ChessEngine } from '@/core/chess/ChessEngine';
import type { AiPersonalityProfile } from '@/types/ai';
import type { PieceType } from '@/types/chess';

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

export const CHECKMATE_SCORE = 100000;
const BISHOP_PAIR_BONUS = 35;
const DOUBLED_PAWN_PENALTY = 15;
const ISOLATED_PAWN_PENALTY = 14;
const PASSED_PAWN_BONUS = [0, 10, 18, 30, 50, 80, 120, 0] as const;

// Non-pawn material threshold for smooth middlegame -> endgame interpolation
const ENDGAME_MATERIAL_START = 2600;

// All piece-square tables are indexed from rank 8 (row 0) down to rank 1 (row 7) for White.
const PAWN_PST: readonly number[] = [
  0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10,
  27, 27, 10, 5, 5, 0, 0, 0, 24, 24, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10,
  10, 5, 0, 0, 0, 0, 0, 0, 0, 0,
];

const KNIGHT_PST: readonly number[] = [
  -50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0,
  -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5,
  -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50,
];

const BISHOP_PST: readonly number[] = [
  -20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10,
  -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10,
  -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20,
];

const ROOK_PST: readonly number[] = [
  0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0,
  0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5,
  5, 0, 0, 0,
];

const QUEEN_PST: readonly number[] = [
  -20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5,
  0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0,
  -10, -20, -10, -10, -5, -5, -10, -10, -20,
];

const KING_MG_PST: readonly number[] = [
  -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40,
  -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30,
  -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0,
  10, 30, 20,
];

const KING_EG_PST: readonly number[] = [
  -50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30,
  20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10,
  20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50,
];

// Encoded piece codes inside the flat 64-square array (0 = empty, +1..+6 white, -1..-6 black)
const EMPTY = 0;
const WP = 1;
const WN = 2;
const WB = 3;
const WR = 4;
const WQ = 5;
const WK = 6;

const KNIGHT_DELTAS: readonly (readonly [number, number])[] = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];

const BISHOP_DIRS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

const ROOK_DIRS: readonly (readonly [number, number])[] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function charToCode(ch: string): number {
  switch (ch) {
    case 'P':
      return WP;
    case 'N':
      return WN;
    case 'B':
      return WB;
    case 'R':
      return WR;
    case 'Q':
      return WQ;
    case 'K':
      return WK;
    case 'p':
      return -WP;
    case 'n':
      return -WN;
    case 'b':
      return -WB;
    case 'r':
      return -WR;
    case 'q':
      return -WQ;
    case 'k':
      return -WK;
    default:
      return EMPTY;
  }
}

function parseFenBoard(fen: string, out: Int8Array): void {
  out.fill(EMPTY);
  const placement = fen.split(' ')[0] ?? '';
  let row = 0;
  let col = 0;
  for (let i = 0; i < placement.length; i += 1) {
    const ch = placement[i];
    if (!ch) continue;
    if (ch === '/') {
      row += 1;
      col = 0;
      continue;
    }
    const digit = ch.charCodeAt(0) - 48;
    if (digit >= 1 && digit <= 8) {
      col += digit;
      continue;
    }
    if (row < 8 && col < 8) {
      out[row * 8 + col] = charToCode(ch);
      col += 1;
    }
  }
}

function isCenter(row: number, col: number): boolean {
  return row >= 2 && row <= 5 && col >= 2 && col <= 5;
}

function countSlidingMobility(
  board: Int8Array,
  row: number,
  col: number,
  isWhite: boolean,
  dirs: readonly (readonly [number, number])[],
): number {
  let count = 0;
  for (const dir of dirs) {
    let r = row + dir[0];
    let c = col + dir[1];
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const target = board[r * 8 + c] ?? EMPTY;
      if (target === EMPTY) {
        count += 1;
      } else {
        if ((isWhite && target < 0) || (!isWhite && target > 0)) {
          count += 1;
        }
        break;
      }
      r += dir[0];
      c += dir[1];
    }
  }
  return count;
}

export class PositionEvaluator {
  // Reusable scratch buffers avoid per-leaf allocations
  private readonly boardBuf = new Int8Array(64);
  private readonly whitePawnFiles = new Int8Array(8);
  private readonly blackPawnFiles = new Int8Array(8);

  /**
   * Returns a score from White's perspective (+ favours White, - favours Black).
   */
  evaluate(engine: ChessEngine, personality: AiPersonalityProfile): number {
    const status = engine.getStatus();
    if (status.phase === 'over') {
      if (status.reason === 'checkmate') {
        return status.winner === 'w' ? CHECKMATE_SCORE : -CHECKMATE_SCORE;
      }
      return 0;
    }

    const board = this.boardBuf;
    parseFenBoard(engine.getFen(), board);

    const wFiles = this.whitePawnFiles;
    const bFiles = this.blackPawnFiles;
    wFiles.fill(0);
    bFiles.fill(0);

    let material = 0;
    let nonPawnMaterial = 0;
    let pstScore = 0;
    let centerControl = 0;
    let whiteBishops = 0;
    let blackBishops = 0;
    let whiteMobility = 0;
    let blackMobility = 0;
    let whiteKingIdx = -1;
    let blackKingIdx = -1;

    for (let idx = 0; idx < 64; idx += 1) {
      const code = board[idx] ?? EMPTY;
      if (code === EMPTY) continue;

      const isWhite = code > 0;
      const sign = isWhite ? 1 : -1;
      const abs = isWhite ? code : -code;
      const row = idx >> 3;
      const col = idx & 7;
      // Mirror row for Black so PSTs are always read from the side's own perspective
      const pstIdx = isWhite ? idx : (7 - row) * 8 + col;

      switch (abs) {
        case WP: {
          material += sign * PIECE_VALUES.p;
          pstScore += sign * (PAWN_PST[pstIdx] ?? 0);
          if (isWhite) {
            wFiles[col] = (wFiles[col] ?? 0) + 1;
            if (row > 0) {
              if (col > 0 && (board[(row - 1) * 8 + (col - 1)] ?? 0) < 0) whiteMobility += 1;
              if (col < 7 && (board[(row - 1) * 8 + (col + 1)] ?? 0) < 0) whiteMobility += 1;
              if ((board[(row - 1) * 8 + col] ?? 0) === EMPTY) whiteMobility += 1;
            }
          } else {
            bFiles[col] = (bFiles[col] ?? 0) + 1;
            if (row < 7) {
              if (col > 0 && (board[(row + 1) * 8 + (col - 1)] ?? 0) > 0) blackMobility += 1;
              if (col < 7 && (board[(row + 1) * 8 + (col + 1)] ?? 0) > 0) blackMobility += 1;
              if ((board[(row + 1) * 8 + col] ?? 0) === EMPTY) blackMobility += 1;
            }
          }
          if (isCenter(row, col)) centerControl += sign * 12;
          break;
        }
        case WN: {
          material += sign * PIECE_VALUES.n;
          nonPawnMaterial += PIECE_VALUES.n;
          pstScore += sign * (KNIGHT_PST[pstIdx] ?? 0);
          let m = 0;
          for (const d of KNIGHT_DELTAS) {
            const nr = row + d[0];
            const nc = col + d[1];
            if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
              const target = board[nr * 8 + nc] ?? EMPTY;
              if (target === EMPTY || (isWhite && target < 0) || (!isWhite && target > 0)) {
                m += 1;
              }
            }
          }
          if (isWhite) whiteMobility += m;
          else blackMobility += m;
          if (isCenter(row, col)) centerControl += sign * 14;
          break;
        }
        case WB: {
          material += sign * PIECE_VALUES.b;
          nonPawnMaterial += PIECE_VALUES.b;
          pstScore += sign * (BISHOP_PST[pstIdx] ?? 0);
          if (isWhite) whiteBishops += 1;
          else blackBishops += 1;
          const m = countSlidingMobility(board, row, col, isWhite, BISHOP_DIRS);
          if (isWhite) whiteMobility += m;
          else blackMobility += m;
          if (isCenter(row, col)) centerControl += sign * 14;
          break;
        }
        case WR: {
          material += sign * PIECE_VALUES.r;
          nonPawnMaterial += PIECE_VALUES.r;
          pstScore += sign * (ROOK_PST[pstIdx] ?? 0);
          const m = countSlidingMobility(board, row, col, isWhite, ROOK_DIRS);
          if (isWhite) whiteMobility += m;
          else blackMobility += m;
          if (isCenter(row, col)) centerControl += sign * 6;
          break;
        }
        case WQ: {
          material += sign * PIECE_VALUES.q;
          nonPawnMaterial += PIECE_VALUES.q;
          pstScore += sign * (QUEEN_PST[pstIdx] ?? 0);
          const m =
            countSlidingMobility(board, row, col, isWhite, BISHOP_DIRS) +
            countSlidingMobility(board, row, col, isWhite, ROOK_DIRS);
          if (isWhite) whiteMobility += m;
          else blackMobility += m;
          if (isCenter(row, col)) centerControl += sign * 6;
          break;
        }
        case WK: {
          if (isWhite) whiteKingIdx = idx;
          else blackKingIdx = idx;
          break;
        }
        default:
          break;
      }
    }

    // Bishop pair bonus
    let bishopPair = 0;
    if (whiteBishops >= 2) bishopPair += BISHOP_PAIR_BONUS;
    if (blackBishops >= 2) bishopPair -= BISHOP_PAIR_BONUS;

    // Pawn structure: doubled, isolated, passed
    let pawnStructure = 0;
    for (let col = 0; col < 8; col += 1) {
      const wc = wFiles[col] ?? 0;
      const bc = bFiles[col] ?? 0;
      if (wc > 1) pawnStructure -= (wc - 1) * DOUBLED_PAWN_PENALTY;
      if (bc > 1) pawnStructure += (bc - 1) * DOUBLED_PAWN_PENALTY;

      const wAdj = (col > 0 ? (wFiles[col - 1] ?? 0) : 0) + (col < 7 ? (wFiles[col + 1] ?? 0) : 0);
      const bAdj = (col > 0 ? (bFiles[col - 1] ?? 0) : 0) + (col < 7 ? (bFiles[col + 1] ?? 0) : 0);
      if (wc > 0 && wAdj === 0) pawnStructure -= wc * ISOLATED_PAWN_PENALTY;
      if (bc > 0 && bAdj === 0) pawnStructure += bc * ISOLATED_PAWN_PENALTY;
    }

    // Passed pawns check
    for (let idx = 0; idx < 64; idx += 1) {
      const code = board[idx] ?? EMPTY;
      if (code !== WP && code !== -WP) continue;
      const row = idx >> 3;
      const col = idx & 7;
      if (code === WP) {
        let passed = true;
        for (let r = row - 1; r >= 0 && passed; r -= 1) {
          if (col > 0 && (board[r * 8 + col - 1] ?? 0) === -WP) passed = false;
          if ((board[r * 8 + col] ?? 0) === -WP) passed = false;
          if (col < 7 && (board[r * 8 + col + 1] ?? 0) === -WP) passed = false;
        }
        if (passed) {
          const rankFromHome = 7 - row;
          pawnStructure += PASSED_PAWN_BONUS[rankFromHome] ?? 0;
        }
      } else {
        let passed = true;
        for (let r = row + 1; r < 8 && passed; r += 1) {
          if (col > 0 && (board[r * 8 + col - 1] ?? 0) === WP) passed = false;
          if ((board[r * 8 + col] ?? 0) === WP) passed = false;
          if (col < 7 && (board[r * 8 + col + 1] ?? 0) === WP) passed = false;
        }
        if (passed) {
          const rankFromHome = row;
          pawnStructure -= PASSED_PAWN_BONUS[rankFromHome] ?? 0;
        }
      }
    }

    // Smooth middlegame -> endgame king PST interpolation (0 = endgame, 1 = middlegame)
    const mgPhase = Math.min(1, nonPawnMaterial / ENDGAME_MATERIAL_START);
    const egPhase = 1 - mgPhase;
    let kingSafety = 0;
    if (whiteKingIdx >= 0) {
      const mg = KING_MG_PST[whiteKingIdx] ?? 0;
      const eg = KING_EG_PST[whiteKingIdx] ?? 0;
      kingSafety += mg * mgPhase + eg * egPhase;
    }
    if (blackKingIdx >= 0) {
      const row = blackKingIdx >> 3;
      const col = blackKingIdx & 7;
      const bIdx = (7 - row) * 8 + col;
      const mg = KING_MG_PST[bIdx] ?? 0;
      const eg = KING_EG_PST[bIdx] ?? 0;
      kingSafety -= mg * mgPhase + eg * egPhase;
    }

    const mobility = (whiteMobility - blackMobility) * 2.5;
    const checkBonus = status.inCheck
      ? (engine.getTurn() === 'w' ? -1 : 1) * personality.checkBonus
      : 0;

    return (
      (material + bishopPair) * personality.materialWeight +
      pstScore +
      pawnStructure +
      centerControl * personality.centerControlWeight +
      mobility * personality.mobilityWeight +
      kingSafety * personality.kingSafetyWeight +
      checkBonus
    );
  }
}
