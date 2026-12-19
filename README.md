# Chaos Chess

An experimental, modular chess platform combining traditional chess with extensible chaos mechanics, special abilities, dynamic board dimensions, environmental effects, cards, and AI opponents.

## Current Development Status

**Active Milestone:** Phase 1 — Project Initialization (complete)

- **Implemented:** React 18, TypeScript (strict), Vite, ESLint (flat config), Prettier, Vitest + React Testing Library, project directory structure, minimalist application shell with reduced-motion CSS support, and baseline documentation.
- **Not yet implemented:** Standard chess engine (Phase 2), AI engine (Phase 3), Chaos framework and content (Phases 4–5), dynamic boards (Phase 6), chaos-aware AI (Phase 7), adaptive environments & polish (Phase 8), community content (Phase 9), multiplayer (Phase 10).

## Technology Stack

- **Frontend:** React 18, TypeScript 5, Vite 5
- **Rendering:** HTML/CSS with CSS custom properties (SVG board rendering planned for Phase 2)
- **Testing:** Vitest, React Testing Library, jsdom (Playwright planned for E2E in later phases)
- **Code Quality:** ESLint 9 (strict type-checked rules), Prettier 3

## Installation

```bash
npm install
```

## Development Commands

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

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Game Rules](docs/GAME_RULES.md)
- [Chess Engine](docs/CHESS_ENGINE.md)
- [Chaos Engine](docs/CHAOS_ENGINE.md)
- [AI System](docs/AI_SYSTEM.md)
- [Effect System](docs/EFFECT_SYSTEM.md)
- [Board System](docs/BOARD_SYSTEM.md)
- [Card System](docs/CARD_SYSTEM.md)
- [Testing](docs/TESTING.md)
- [Roadmap](docs/ROADMAP.md)
- [Changelog](docs/CHANGELOG.md)
