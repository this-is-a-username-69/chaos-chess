# Architecture

## Status

Phase 1 establishes the directory layout, build tooling, strict TypeScript configuration, linting, formatting, and the minimalist presentation shell. No gameplay engine code exists yet.

## Planned Layered Architecture

| Layer        | Directory                                                                    | Responsibility                                                                                   |
| ------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Presentation | `src/app/`, `src/rendering/`                                                 | React shell, UI controls, board/piece/effect/environment rendering                               |
| Core Engine  | `src/core/chess/`, `src/core/rules/`, `src/core/board/`, `src/core/state/`   | Standard chess engine adapter, rule definitions, dynamic board abstraction, canonical game state |
| Chaos Engine | `src/core/chaos/{events,abilities,cards,effects,triggers,registry,resolver}` | Registries, triggers, effect & conflict resolution, durations                                    |
| AI Engine    | `src/ai/{agents,personalities,evaluation,search,workers}`                    | Action generation, evaluation, search algorithms, personalities, Web Workers                     |
| Services     | `src/services/{replay,persistence}`                                          | Replay recording, local persistence, future networking                                           |
| Shared       | `src/types/`, `src/utils/`                                                   | Shared TypeScript interfaces and deterministic utilities                                         |

## Architectural Rules

1. UI components must never directly mutate game state.
2. All actions pass through a centralized action-validation interface.
3. Chess logic and chaos logic remain strictly separated.
4. AI and human players use the same action interface.
5. Rendering is independent of internal game-state representation.
6. Important state changes are recorded for history and replay.
7. Randomness uses a centralized seeded random manager.
8. Game state transitions are testable independently of React.
9. Avoid circular dependencies and monolithic modules.
10. Keep future server-authoritative multiplayer compatibility in mind without adding a premature backend.
