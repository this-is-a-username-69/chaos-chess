# Game Rules

**Status:** Standard chess (Phase 2) + Chaos mode with Center Throne objective (Phase 5) implemented.

- **Standard chess:** 8×8 board, legal moves, captures, check/checkmate, stalemate, castling, en passant, promotion, draws, undo, restart.
- **Alternative victory (`src/core/rules/VictoryEvaluator.ts`):** When Chaos Mode is enabled, a King reaching a center square (`d4`, `e4`, `d5`, `e5` on 8×8) wins by **Center Throne**. Standard checkmate/game-over outcomes take priority over Center Throne.
