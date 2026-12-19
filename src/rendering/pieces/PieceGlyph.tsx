import type { Piece, PieceType } from '@/types/chess';

const PIECE_SYMBOLS: Record<PieceType, string> = {
  k: '\u265A',
  q: '\u265B',
  r: '\u265C',
  b: '\u265D',
  n: '\u265E',
  p: '\u265F',
};

const PIECE_NAMES: Record<PieceType, string> = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
};

interface PieceGlyphProps {
  piece: Piece;
  x: number;
  y: number;
  size: number;
}

export function PieceGlyph({ piece, x, y, size }: PieceGlyphProps) {
  const isWhite = piece.color === 'w';
  return (
    <text
      x={x + size / 2}
      y={y + size * 0.54}
      textAnchor="middle"
      dominantBaseline="middle"
      fontSize={size * 0.78}
      className={isWhite ? 'chess-piece chess-piece--white' : 'chess-piece chess-piece--black'}
      aria-label={`${isWhite ? 'White' : 'Black'} ${PIECE_NAMES[piece.type]}`}
      style={{ pointerEvents: 'none', userSelect: 'none' }}
    >
      {PIECE_SYMBOLS[piece.type]}
    </text>
  );
}
