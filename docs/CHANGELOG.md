# Changelog

## 0.5.0 — Phase 5: Chaos Content

### Added

- 5 events (`Solar Flare`, `Cold Snap`, `Arcane Surge`, `Hidden Omen`, `Aftershock`), 5 abilities (`Frost Ward`, `Blink Step`, `Iron Resolve`, `Overclock`, `Cleansing Pulse`), 4 starter cards (`Ember Scroll`, `Glacier Veil`, `Phase Cloak`, `Chaos Spark`), and 2 themed environments (`Ice`, `Fire`).
- `registerStandardChaosContent` bootstrap helper and `VictoryEvaluator` (`Center Throne` objective with checkmate priority).
- `ChaosPanel` UI, `data-environment` CSS themes, and live Chaos turn integration in `HomePage`.
- Unit tests in `tests/unit/chaos/content.test.ts` and updated `App.test.tsx`.

## 0.4.0 — Phase 4: Chaos Framework

### Added

- Chaos types, `SeededRandom`, `MechanicRegistry`, `ConflictResolver`, `EffectResolver`, `TriggerManager`, `ChaosEngine`, and `docs/TO_BE_FIXED.md`.

## 0.3.0 — Phase 3: AI Foundation

### Added

- AI types, 5 difficulties, 7 personalities, `ActionGenerator`, `PositionEvaluator`, `MinimaxSearch`, `DecisionController`, Web Worker execution, and UI settings.

## 0.2.0 — Phase 2: Standard Chess Foundation

### Added

- `chess.js` v1.4.0 adapter, variable-dimension board helpers, `ActionValidator`, `GameController`, SVG board/pieces, promotion picker, move history, undo/restart.

## 0.1.0 — Phase 1: Project Initialization

### Added

- Vite 5, React 18, strict TypeScript 5, ESLint 9, Prettier 3, Vitest, directory structure, and docs.
