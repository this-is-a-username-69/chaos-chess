import { describe, expect, it } from 'vitest';
import { buildPresetBoard, linkPortals, resizeBoard, setTileType } from '@/core/board/boardOps';
import { DynamicBoardEngine } from '@/core/board/DynamicBoardEngine';
import { generateDynamicMoves } from '@/core/board/dynamicMoves';
import { createEmptyBoard, setSquarePiece } from '@/core/board/board';

describe('Dynamic board system', () => {
  it('builds Mini 6x6 and Grand 10x8 presets with exact square counts', () => {
    const mini = buildPresetBoard('mini-6x6');
    expect(mini.dimensions).toEqual({ files: 6, ranks: 6 });
    expect(Object.keys(mini.squares)).toHaveLength(36);

    const grand = buildPresetBoard('grand-10x8');
    expect(grand.dimensions).toEqual({ files: 10, ranks: 8 });
    expect(Object.keys(grand.squares)).toHaveLength(80);
  });

  it('expands and shrinks boards, evicting occupied squares and clearing dangling portals', () => {
    let board = buildPresetBoard('mini-6x6');
    board = linkPortals(board, 'a3', 'f3');
    const expanded = resizeBoard(board, { files: 7, ranks: 7 });
    expect(expanded.board.dimensions).toEqual({ files: 7, ranks: 7 });
    expect(expanded.evictedPieces).toHaveLength(0);

    const shrunk = resizeBoard(board, { files: 5, ranks: 5 });
    expect(shrunk.board.dimensions).toEqual({ files: 5, ranks: 5 });
    expect(shrunk.evictedPieces.length).toBeGreaterThan(0);
    expect(shrunk.board.squares.a3?.tileType).toBe('normal');
    expect(shrunk.board.squares.a3?.portalTargetId).toBeUndefined();
  });

  it('blocks sliding pieces on void/inaccessible tiles', () => {
    let board = createEmptyBoard({ files: 5, ranks: 5 });
    board = setSquarePiece(board, 'a1', { id: 'w-r', type: 'r', color: 'w' });
    board = setTileType(board, 'a3', 'void', false);

    const moves = generateDynamicMoves(board, 'w', 'a1').map((m) => m.to);
    expect(moves).toContain('a2');
    expect(moves).not.toContain('a3');
    expect(moves).not.toContain('a4');
  });

  it('teleports pieces entering linked open portal squares', () => {
    const engine = new DynamicBoardEngine('portal-arena-8x8');
    expect(engine.makeMove({ type: 'move', from: 'a2', to: 'a4' }).ok).toBe(true);
    expect(engine.getBoard().squares.a4?.piece).toBeNull();
    expect(engine.getBoard().squares.h5?.piece?.type).toBe('p');
  });

  it('supports runtime resize and undo on dynamic boards', () => {
    const engine = new DynamicBoardEngine('mini-6x6');
    expect(engine.makeMove({ type: 'move', from: 'a2', to: 'a3' }).ok).toBe(true);
    expect(engine.getHistory()).toHaveLength(1);

    const evicted = engine.resize({ files: 5, ranks: 5 });
    expect(evicted.length).toBeGreaterThan(0);
    expect(engine.getBoard().dimensions).toEqual({ files: 5, ranks: 5 });

    expect(engine.undo()).toBe(true);
    expect(engine.getBoard().dimensions).toEqual({ files: 6, ranks: 6 });
  });
});
