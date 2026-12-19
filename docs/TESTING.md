# Testing

## Status

Phase 3 unit tests cover:

- `tests/unit/core/board.test.ts` — coordinate conversion, bounds checks, arbitrary board dimensions, immutable updates.
- `tests/unit/core/chess.test.ts` — standard chess rules, castling, en passant, promotion, checkmate, stalemate, insufficient material, undo, restart.
- `tests/unit/ai/ai.test.ts` — personality profiles, material evaluation, legal move validation, mate-in-1 detection, cancellation fallback, game-over handling.
- `tests/unit/app/App.test.tsx` — board rendering, AI settings controls, PvP move + undo, human vs AI response loop.

## Commands

- `npm test` — run unit and integration tests once.
- `npm run test:watch` — run tests in watch mode.
