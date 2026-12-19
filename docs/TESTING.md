# Testing

## Status

Phase 2 unit tests cover:

- `tests/unit/core/board.test.ts` — coordinate conversion, bounds checks, arbitrary board dimensions, immutable updates.
- `tests/unit/core/chess.test.ts` — starting state, legal/illegal moves, castling, en passant, promotion, checkmate, stalemate, insufficient material, undo, restart.
- `tests/unit/app/App.test.tsx` — chessboard rendering, move execution, history update, undo control.

## Commands

- `npm test` — run unit and integration tests once.
- `npm run test:watch` — run tests in watch mode.
