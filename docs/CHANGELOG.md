# Changelog

## 0.6.0 — Phase 6: Dynamic Board System

### Added

- `TileType` (`normal`, `fire`, `ice`, `portal`, `void`) and `portalTargetId` on `BoardSquare`.
- `boardOps.ts` (`setTileType`, `linkPortals`, `resizeBoard`, and 4 presets: `Standard 8×8`, `Mini 6×6`, `Grand 10×8`, `Portal Arena 8×8`).
- `dynamicMoves.ts` dimension-agnostic move generator and `DynamicBoardEngine` with portal teleportation, runtime resize, undo, and reset.
- `BoardPresetPanel` UI and dynamic tile rendering in `ChessBoard.tsx`.
- Unit tests in `tests/unit/core/dynamicBoard.test.ts` and updated `App.test.tsx`.

## 0.5.0 — Phase 5: Chaos Content

### Added

- 5 events, 5 abilities, 4 starter cards, `Ice`/`Fire` environments, `Center Throne` objective victory, and `ChaosPanel` UI.

## 0.4.0 — Phase 4: Chaos Framework

### Added

- Chaos types, `SeededRandom`, `MechanicRegistry`, `ConflictResolver`, `EffectResolver`, `TriggerManager`, `ChaosEngine`, and `docs/TO_BE_FIXED.md`.

## 0.3.0 — Phase 3: AI Foundation

### Added

- AI types, 5 difficulties, 7 personalities, `ActionGenerator`, `PositionEvaluator`, `MinimaxSearch`, `DecisionController`, Web Worker execution.

## 0.2.0 — Phase 2: Standard Chess Foundation

### Added

- `chess.js` v1.4.0 adapter, variable-dimension board helpers, `ActionValidator`, `GameController`, SVG board/pieces, promotion picker, move history, undo/restart.

## 0.1.0 — Phase 1: Project Initialization

### Added

- Vite 5, React 18, strict TypeScript 5, ESLint 9, Prettier 3, Vitest, directory structure, and docs.
