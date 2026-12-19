import type { BoardDimensions, BoardPosition } from '@/types/board';

export const STANDARD_BOARD_DIMENSIONS: BoardDimensions = {
  files: 8,
  ranks: 8,
};

export function fileIndexToLabel(file: number): string {
  return String.fromCharCode('a'.charCodeAt(0) + file);
}

export function positionToSquareId(position: BoardPosition): string {
  return `${fileIndexToLabel(position.file)}${String(position.rank + 1)}`;
}

export function squareIdToPosition(squareId: string): BoardPosition | null {
  const match = /^([a-z]+)(\d+)$/i.exec(squareId.trim());
  if (!match) return null;
  const filePart = match[1];
  const rankPart = match[2];
  if (!filePart || !rankPart) return null;
  const fileChar = filePart.toLowerCase();
  if (fileChar.length !== 1) return null;
  const file = fileChar.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = Number.parseInt(rankPart, 10) - 1;
  if (Number.isNaN(rank) || file < 0 || rank < 0) return null;
  return { file, rank };
}

export function isWithinBounds(position: BoardPosition, dimensions: BoardDimensions): boolean {
  return (
    position.file >= 0 &&
    position.file < dimensions.files &&
    position.rank >= 0 &&
    position.rank < dimensions.ranks
  );
}
