# Chaos Chess

An experimental, modular chess platform combining traditional chess with extensible chaos mechanics, special abilities, dynamic board dimensions, environmental effects, cards, and AI opponents.

## Current Development Status

**Active Milestone:** Phase 3 — AI Foundation (complete)

- **Implemented:** Project foundation (Phase 1), standard 8×8 chess (Phase 2), and human vs AI with 5 difficulty levels, 7 personalities, iterative-deepening minimax + alpha-beta pruning, Web Worker execution, and cancellation (Phase 3).
- **Not yet implemented:** Chaos framework and content (Phases 4–5), dynamic boards (Phase 6), chaos-aware AI (Phase 7), adaptive environments & polish (Phase 8), community content (Phase 9), multiplayer (Phase 10).

## Technology Stack

- **Frontend:** React 18, TypeScript 5, Vite 5
- **Chess Engine:** `chess.js` behind internal `ChessEngine` interface
- **AI Engine:** Custom TypeScript minimax + alpha-beta pruning in Web Workers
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
