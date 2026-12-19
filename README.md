# Chaos Chess

An experimental, modular chess platform combining traditional chess with extensible chaos mechanics, special abilities, dynamic board dimensions, environmental effects, cards, and AI opponents.

## Current Development Status

**Active Milestone:** Phase 2 — Standard Chess Foundation (complete)

- **Implemented:** Project foundation (Phase 1) plus playable standard 8×8 chess with `chess.js` adapter, variable-dimension board abstraction, centralized action validation, SVG board/pieces, check/checkmate, stalemate, castling, en passant, promotion picker, draw detection, SAN move history, undo, and restart.
- **Not yet implemented:** AI engine (Phase 3), Chaos framework and content (Phases 4–5), dynamic boards (Phase 6), chaos-aware AI (Phase 7), adaptive environments & polish (Phase 8), community content (Phase 9), multiplayer (Phase 10).

## Technology Stack

- **Frontend:** React 18, TypeScript 5, Vite 5
- **Chess Engine:** `chess.js` behind internal `ChessEngine` interface
- **Rendering:** SVG chessboard & pieces with CSS custom properties
- **Testing:** Vitest, React Testing Library, jsdom
- **Code Quality:** ESLint 9 (strict type-checked rules), Prettier 3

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
