# To Be Fixed (Post-Roadmap Backlog)

Non-blocking improvements intentionally deferred until the core roadmap phases are complete.

## AI Engine (from Phase 3)

- **Strength & depth:** Default Level 2 uses `maxDepth: 2`, `timeBudgetMs: 250`, and `noise: 90` (nearly a full pawn of random jitter). Raise defaults or tune per-level noise curve.
- **Quiescence search:** Add capture/check quiescence search at `depth === 0` to eliminate horizon blunders.
- **Evaluation quality:** Add piece-square tables, pawn structure evaluation, bishop pair, endgame king centralization, and both-side mobility (currently side-to-move only).
- **Performance:** Avoid calling `getBoard()` (which allocates a new 64-square map) on every leaf node; add MVV-LVA capture ordering and a transposition table.
