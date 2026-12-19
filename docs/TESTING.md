# Testing

## Status

Phase 1 configures **Vitest**, **React Testing Library**, and **jsdom**.

- `tests/unit/app/App.test.tsx` — smoke tests confirming the Phase 1 shell renders the brand, phase badge, and architecture layer list.

## Commands

- `npm test` — run unit and integration tests once.
- `npm run test:watch` — run tests in watch mode.

## Planned Coverage

- **Phase 2:** Standard chess movement, captures, check/checkmate, stalemate, castling, en passant, promotion, draw conditions, undo/restart.
- **Phase 3:** AI move legality, evaluation, difficulty separation, personality weighting, worker cancellation.
- **Phase 4+:** Registries, seeded RNG reproducibility, triggers, effect/conflict resolution, infinite-loop guards, dynamic boards, interaction tests, randomized invariant tests, Playwright E2E tests.
