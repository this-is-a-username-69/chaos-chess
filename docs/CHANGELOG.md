# Changelog

## 0.4.0 — Phase 4: Chaos Framework

### Added

- Chaos domain types (`src/types/chaos.ts`).
- `SeededRandom` deterministic PRNG (Mulberry32) with snapshot/restore.
- Generic `MechanicRegistry<T>` and `ChaosRegistries` (`events`, `abilities`, `cards`).
- `ConflictResolver` (`override`, `stack`, `ignore`, `replace_by_priority`) and priority-ordered `EffectResolver` with duration expiry and max-effect cap.
- `TriggerManager` with chain-depth cap and `ChaosEngine` with hidden event queue, cycle-safe event chains, and `getPublicState()` redaction.
- Deferred backlog file `docs/TO_BE_FIXED.md`.
- Unit tests in `tests/unit/chaos/chaos.test.ts`.

## 0.3.0 — Phase 3: AI Foundation

### Added

- AI domain types, 5 difficulties, 7 personalities, `ActionGenerator`, `PositionEvaluator`, `MinimaxSearch`, `DecisionController`, Web Worker execution, and UI settings.

## 0.2.0 — Phase 2: Standard Chess Foundation

### Added

- `chess.js` v1.4.0 adapter, variable-dimension board helpers, `ActionValidator`, `GameController`, SVG board/pieces, promotion picker, move history, undo/restart.

## 0.1.0 — Phase 1: Project Initialization

### Added

- Vite 5, React 18, strict TypeScript 5, ESLint 9, Prettier 3, Vitest, directory structure, and docs.
