# Testing

## Status

Phase 5 unit tests cover:

- `tests/unit/core/board.test.ts` — coordinate conversion, bounds checks, arbitrary board dimensions, immutable updates.
- `tests/unit/core/chess.test.ts` — standard chess rules, castling, en passant, promotion, checkmate, stalemate, insufficient material, undo, restart.
- `tests/unit/ai/ai.test.ts` — personality profiles, material evaluation, legal move validation, mate-in-1 detection, cancellation fallback, game-over handling.
- `tests/unit/chaos/chaos.test.ts` — RNG, conflicts, effect caps, duration expiry, registry uniqueness, hidden-event redaction, cycle protection.
- `tests/unit/chaos/content.test.ts` — 5 events, 5 abilities, 4 cards, 2 environments, chaining, hidden omen, Center Throne victory & checkmate priority.
- `tests/unit/app/App.test.tsx` — board rendering, Chaos panel, environment switching, ability activation, AI response loop.
