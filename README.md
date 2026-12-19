# Chaos Chess

An experimental, modular chess platform combining traditional chess with extensible chaos mechanics, special abilities, dynamic board dimensions, environmental effects, cards, and AI opponents.

## Current Development Status

**Active Milestone:** Phase 4 — Chaos Framework (complete)

- **Implemented:** Project foundation (Phase 1), standard 8×8 chess (Phase 2), AI foundation with Web Worker (Phase 3), and Chaos framework with seeded RNG, registries, triggers, effect/conflict resolution, loop guards, and hidden-state redaction (Phase 4).
- **Not yet implemented:** Chaos content (Phase 5), dynamic boards (Phase 6), chaos-aware AI (Phase 7), adaptive environments & polish (Phase 8), community content (Phase 9), multiplayer (Phase 10).
- **Deferred improvements:** Tracked in [To Be Fixed](docs/TO_BE_FIXED.md).

## Commands

| Command                | Description                                           |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Start Vite development server                         |
| `npm run build`        | Type-check and build production bundle to `dist/`     |
| `npm run preview`      | Preview the production build locally                  |
| `npm run typecheck`    | Run strict TypeScript checking without emitting files |
| `npm run lint`         | Run ESLint across the repository                      |
| `npm run format`       | Format files with Prettier                            |
| `npm run format:check` | Verify Prettier formatting                            |
| `npm test`             | Run Vitest unit and integration tests                 |
| `npm run test:watch`   | Run Vitest in watch mode                              |
