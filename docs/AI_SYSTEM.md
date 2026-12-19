# AI System

**Status:** Foundation implemented (Phase 3); chaos-aware AI scheduled for Phase 7.

- `src/types/ai.ts` — `AiDifficulty`, `AiPersonalityId`, `AiPersonalityProfile`, `AiDifficultyConfig`, `AiSearchRequest`, `AiSearchResult`, `AiMatchSettings`.
- `src/ai/personalities/profiles.ts` — 5 independent difficulty levels (Beginner → Expert) and 7 personality profiles (`balanced`, `aggressive`, `defensive`, `tactical`, `chaotic`, `adaptive`, `opportunistic`).
- `src/ai/agents/ActionGenerator.ts` — generates and orders legal `MoveAction`s (captures, promotions, checks, mates first).
- `src/ai/evaluation/PositionEvaluator.ts` — evaluates material, dimension-aware center control, mobility, king safety, and check bonus using personality weights.
- `src/ai/search/MinimaxSearch.ts` — iterative-deepening minimax with optional alpha-beta pruning, time budget, cancellation hook, and safe fallback.
- `src/ai/agents/DecisionController.ts` — coordinates engine, difficulty, personality, and search.
- `src/ai/workers/ai.worker.ts` & `AiWorkerClient.ts` — off-main-thread Web Worker execution with cancellation and synchronous fallback when `Worker` is unavailable (e.g., jsdom tests).
