# Changelog

## 0.3.0 — Phase 3: AI Foundation

### Added

- AI domain types (`src/types/ai.ts`).
- 5 independent difficulty configurations and 7 personality profiles (`src/ai/personalities/profiles.ts`).
- `ActionGenerator`, `PositionEvaluator`, `MinimaxSearch` (iterative deepening + alpha-beta pruning + cancellation + time budget), and `DecisionController`.
- Web Worker execution (`ai.worker.ts`) and `AiWorkerClient` with stale-search cancellation and safe fallback.
- `AiSettingsPanel` and human vs AI match flow in `HomePage` using shared `GameController.dispatch`.
- Unit tests in `tests/unit/ai/ai.test.ts` and updated `App.test.tsx`.

## 0.2.0 — Phase 2: Standard Chess Foundation

### Added

- `chess.js` v1.4.0 integrated behind `ChessEngine` interface (`ChessJsAdapter`).
- Variable-dimension board types and immutable helpers (`src/types/board.ts`, `src/core/board/`).
- Centralized `ActionValidator` and `GameController` state orchestration.
- SVG `ChessBoard` and `PieceGlyph` renderers, `PromotionPicker`, `MoveHistory`, undo/restart controls.

## 0.1.0 — Phase 1: Project Initialization

### Added

- Vite 5, React 18, strict TypeScript 5, ESLint 9, Prettier 3, Vitest, directory structure, and docs.
