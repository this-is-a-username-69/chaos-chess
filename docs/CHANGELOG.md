# Changelog

## 1.0.0 — Phases 7–10 Complete

### Added (Phase 10: Multiplayer)

- Typed WS-ready protocol (`src/services/multiplayer/protocol.ts`), server-authoritative `LocalRoomServer` (rooms, turn enforcement, action validation, reconnect tokens), and `MultiplayerPanel`.

### Added (Phase 9: Community Content)

- Declarative JSON schema (`MechanicSchema.ts`), strict validator rejecting executable keys (`MechanicValidator.ts`), sandboxed `MechanicLoader.ts`, and `CommunityPackPanel` import/export UI.

### Added (Phase 8: Visual Polish & Accessibility)

- Web Audio API `SoundManager` with mute toggle, `EventToast`, `SettingsBar`, high-contrast theme, and reduced-motion override.

### Added (Phase 7: Chaos-Aware AI)

- `ChaosEvaluator` (public chaos effects, hidden-event risk, Center Throne objective, dynamic tiles) and `ChaosDecisionAdvisor` (difficulty/personality-gated ability/card advice).

## 0.6.0 — Phase 6: Dynamic Board System

- `TileType`, `boardOps.ts`, `dynamicMoves.ts`, `DynamicBoardEngine`, `BoardPresetPanel`, dynamic SVG tiles.

## 0.5.0 — Phase 5: Chaos Content

- 5 events, 5 abilities, 4 cards, `Ice`/`Fire` environments, `Center Throne` objective victory, `ChaosPanel`.

## 0.4.0 — Phase 4: Chaos Framework

- Chaos types, `SeededRandom`, `MechanicRegistry`, `ConflictResolver`, `EffectResolver`, `TriggerManager`, `ChaosEngine`, `docs/TO_BE_FIXED.md`.

## 0.3.0 — Phase 3: AI Foundation

- 5 difficulties, 7 personalities, `ActionGenerator`, `PositionEvaluator`, `MinimaxSearch`, `DecisionController`, Web Worker execution.

## 0.2.0 — Phase 2: Standard Chess Foundation

- `chess.js` v1.4.0 adapter, variable-dimension board helpers, `ActionValidator`, `GameController`, SVG board/pieces, promotion picker, history, undo/restart.

## 0.1.0 — Phase 1: Project Initialization

- Vite 5, React 18, strict TypeScript 5, ESLint 9, Prettier 3, Vitest, directory structure, and docs.
