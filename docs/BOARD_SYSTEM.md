# Board System

**Status:** Dynamic board system implemented (Phase 6).

- `src/types/board.ts` — `TileType` (`normal`, `fire`, `ice`, `portal`, `void`), `BoardDimensions`, `BoardSquare` (with optional `portalTargetId`), `BoardState`.
- `src/core/board/coordinates.ts` — coordinate conversion and bounds helpers.
- `src/core/board/board.ts` — immutable keyed-map helpers.
- `src/core/board/boardOps.ts` — `setTileType`, `linkPortals`, `resizeBoard` (clamped 4–12, returns evicted pieces, clears dangling portal links), and presets (`standard-8x8`, `mini-6x6`, `grand-10x8`, `portal-arena-8x8`).
- `src/core/board/dynamicMoves.ts` — dimension-agnostic move generator blocking `void`/inaccessible tiles.
- `src/core/board/DynamicBoardEngine.ts` — playable non-standard board controller with portal teleportation, resizing, king-capture victory, undo snapshot stack, and reset.
- `src/rendering/board/ChessBoard.tsx` — SVG renderer supporting arbitrary dimensions and `void`, `fire`, `ice`, and `portal` tiles.
