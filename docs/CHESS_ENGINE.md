# Chess Engine

**Status:** Implemented (Phase 2).

- `src/core/chess/ChessEngine.ts` — internal interface decoupling UI, rules, and future AI from `chess.js`.
- `src/core/chess/ChessJsAdapter.ts` — `chess.js` v1.4.0 adapter implementing board conversion, legal move lookup, check/checkmate, stalemate, insufficient material, threefold repetition, 50-move rule, castling, en passant, promotion, move history, undo, reset, and cloning.
- `src/core/rules/ActionValidator.ts` — centralized validator for `move`, `undo`, and `restart` actions.
- `src/core/state/GameController.ts` — dispatches validated actions and exposes immutable `GameState` snapshots.
