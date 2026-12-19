# Changelog

## 0.2.0 — Phase 2: Standard Chess Foundation

### Added

- `chess.js` v1.4.0 integrated behind `ChessEngine` interface (`ChessJsAdapter`).
- Variable-dimension board types and immutable helpers (`src/types/board.ts`, `src/core/board/`).
- Centralized `ActionValidator` and `GameController` state orchestration.
- SVG `ChessBoard` and `PieceGlyph` renderers with coordinates, legal move dots, capture rings, last-move and check highlights.
- `PromotionPicker` dialog, `MoveHistory` panel, undo/restart controls, and responsive game layout.
- Unit tests for board abstraction, standard chess rules, and App interaction.

## 0.1.0 — Phase 1: Project Initialization

### Added

- Vite 5, React 18, and strict TypeScript 5 configuration (`tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`).
- ESLint 9 flat configuration with `strictTypeChecked` TypeScript rules, React Hooks rules, and Prettier integration.
- Prettier 3 formatting configuration.
- Vitest + React Testing Library + jsdom test configuration.
- Modular directory structure and initial documentation.
