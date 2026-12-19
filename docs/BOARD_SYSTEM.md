# Board System

**Status:** Base abstraction implemented (Phase 2); dynamic resizing and special tiles scheduled for Phase 6.

- `src/types/board.ts` — `BoardDimensions`, `BoardPosition`, `BoardSquare`, and `BoardState` (keyed map, not hardcoded to 64 squares).
- `src/core/board/coordinates.ts` — coordinate conversion and bounds helpers.
- `src/core/board/board.ts` — immutable board creation, piece placement, lookup, and top-down ordering helpers.
- `src/rendering/board/ChessBoard.tsx` — SVG board renderer driven by `board.dimensions`.
