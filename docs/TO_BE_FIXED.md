# To Be Fixed (Post-Roadmap Backlog)

Non-blocking improvements intentionally deferred until the core roadmap phases are complete.

## AI Engine (from Phase 3) — Completed (Post-v1.0)

- [x] **Strength & depth:** Raised per-level `maxDepth` and `timeBudgetMs` and tightened `noise` curve (default Level 2: `maxDepth: 3`, `timeBudgetMs: 600`, `noise: 25`).
- [x] **Quiescence search:** Added capture/promotion/check quiescence search (`MAX_QUIESCENCE_DEPTH = 4`) at `depth === 0` with check-evasion handling.
- [x] **Evaluation quality:** Added piece-square tables, bishop pair bonus (`+35`), pawn structure (doubled, isolated, passed), smooth endgame king centralization, and both-side mobility.
- [x] **Performance:** Replaced per-leaf `getBoard()` allocation with reusable FEN-parsed `Int8Array` buffers, added MVV-LVA capture ordering, and added a bounded transposition table with best-move ordering.
