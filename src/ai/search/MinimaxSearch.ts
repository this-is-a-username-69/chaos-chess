import { ActionGenerator, moveKey } from '@/ai/agents/ActionGenerator';
import { CHECKMATE_SCORE, PositionEvaluator } from '@/ai/evaluation/PositionEvaluator';
import type { ChessEngine } from '@/core/chess/ChessEngine';
import type { MoveAction } from '@/types/actions';
import type { AiDifficultyConfig, AiPersonalityProfile } from '@/types/ai';

export interface SearchOutput {
  readonly action: MoveAction | null;
  readonly score: number;
  readonly depthReached: number;
  readonly nodesEvaluated: number;
  readonly cancelled: boolean;
}

type TTFlag = 'exact' | 'lower' | 'upper';

interface TTEntry {
  readonly depth: number;
  readonly score: number;
  readonly flag: TTFlag;
  readonly bestMove?: string;
}

const MAX_TT_ENTRIES = 50_000;
const MAX_QUIESCENCE_DEPTH = 4;

function ttKeyFromFen(fen: string): string {
  const parts = fen.split(' ');
  return `${parts[0] ?? ''} ${parts[1] ?? ''} ${parts[2] ?? ''} ${parts[3] ?? ''}`;
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function toMoveInput(action: MoveAction) {
  return action.promotion
    ? { from: action.from, to: action.to, promotion: action.promotion }
    : { from: action.from, to: action.to };
}

export class MinimaxSearch {
  private readonly actionGenerator: ActionGenerator;
  private readonly evaluator: PositionEvaluator;

  constructor(actionGenerator = new ActionGenerator(), evaluator = new PositionEvaluator()) {
    this.actionGenerator = actionGenerator;
    this.evaluator = evaluator;
  }

  search(
    engine: ChessEngine,
    difficulty: AiDifficultyConfig,
    personality: AiPersonalityProfile,
    options?: { seed?: number; shouldCancel?: () => boolean },
  ): SearchOutput {
    const startTime = Date.now();
    const deadline = startTime + difficulty.timeBudgetMs;
    const rng = createSeededRandom(options?.seed ?? startTime);
    const maximizing = engine.getTurn() === 'w';
    const tt = new Map<string, TTEntry>();

    let nodesEvaluated = 0;
    let cancelled = false;
    let timedOut = false;

    const shouldStop = (): boolean => {
      if (options?.shouldCancel?.()) {
        cancelled = true;
        return true;
      }
      if (nodesEvaluated > 0 && nodesEvaluated % 64 === 0 && Date.now() >= deadline) {
        timedOut = true;
        return true;
      }
      return false;
    };

    const quiesce = (
      node: ChessEngine,
      alpha: number,
      beta: number,
      isMax: boolean,
      qDepth: number,
    ): number => {
      nodesEvaluated += 1;
      if (shouldStop()) {
        return this.evaluator.evaluate(node, personality);
      }

      const status = node.getStatus();
      if (status.phase === 'over') {
        if (status.reason === 'checkmate') {
          return status.winner === 'w'
            ? CHECKMATE_SCORE - (MAX_QUIESCENCE_DEPTH - qDepth)
            : -(CHECKMATE_SCORE - (MAX_QUIESCENCE_DEPTH - qDepth));
        }
        return 0;
      }

      const inCheck = status.inCheck;
      const standPat = this.evaluator.evaluate(node, personality);

      let localAlpha = alpha;
      let localBeta = beta;

      if (!inCheck) {
        if (isMax) {
          if (standPat >= localBeta) return localBeta;
          if (standPat > localAlpha) localAlpha = standPat;
        } else {
          if (standPat <= localAlpha) return localAlpha;
          if (standPat < localBeta) localBeta = standPat;
        }
      }

      if (qDepth === 0) {
        return standPat;
      }

      const candidates = inCheck
        ? this.actionGenerator.generateMoves(node)
        : this.actionGenerator.generateTacticalMoves(node);

      if (candidates.length === 0) {
        return standPat;
      }

      let best = inCheck ? (isMax ? -Infinity : Infinity) : standPat;

      for (const candidate of candidates) {
        const moved = node.makeMove(toMoveInput(candidate.action));
        if (!moved) continue;

        const score = quiesce(node, localAlpha, localBeta, !isMax, qDepth - 1);
        node.undo();

        if (isMax) {
          if (score > best) best = score;
          if (best > localAlpha) localAlpha = best;
          if (localBeta <= localAlpha) break;
        } else {
          if (score < best) best = score;
          if (best < localBeta) localBeta = best;
          if (localBeta <= localAlpha) break;
        }

        if (cancelled || timedOut) break;
      }

      return best;
    };

    const minimax = (
      node: ChessEngine,
      depth: number,
      ply: number,
      alpha: number,
      beta: number,
      isMax: boolean,
    ): number => {
      nodesEvaluated += 1;
      if (shouldStop()) {
        return this.evaluator.evaluate(node, personality);
      }

      const status = node.getStatus();
      if (status.phase === 'over') {
        if (status.reason === 'checkmate') {
          return status.winner === 'w' ? CHECKMATE_SCORE - ply : -(CHECKMATE_SCORE - ply);
        }
        return 0;
      }

      const origAlpha = alpha;
      const origBeta = beta;
      const key = ttKeyFromFen(node.getFen());
      const cached = tt.get(key);
      let ttBestMove: string | undefined;

      if (cached) {
        ttBestMove = cached.bestMove;
        if (cached.depth >= depth && difficulty.useAlphaBeta) {
          if (cached.flag === 'exact') return cached.score;
          if (cached.flag === 'lower' && cached.score > alpha) {
            alpha = cached.score;
          } else if (cached.flag === 'upper' && cached.score < beta) {
            beta = cached.score;
          }
          if (alpha >= beta) return cached.score;
        }
      }

      if (depth <= 0) {
        return quiesce(node, alpha, beta, isMax, MAX_QUIESCENCE_DEPTH);
      }

      const candidates = this.actionGenerator.generateMoves(node, ttBestMove);
      if (candidates.length === 0) {
        return this.evaluator.evaluate(node, personality);
      }

      let best = isMax ? -Infinity : Infinity;
      let bestMoveKey: string | undefined;
      let localAlpha = alpha;
      let localBeta = beta;

      for (const candidate of candidates) {
        const moved = node.makeMove(toMoveInput(candidate.action));
        if (!moved) continue;

        const score = minimax(node, depth - 1, ply + 1, localAlpha, localBeta, !isMax);
        node.undo();

        if (isMax) {
          if (score > best) {
            best = score;
            bestMoveKey = moveKey(candidate.action);
          }
          if (difficulty.useAlphaBeta) {
            if (best > localAlpha) localAlpha = best;
            if (localBeta <= localAlpha) break;
          }
        } else {
          if (score < best) {
            best = score;
            bestMoveKey = moveKey(candidate.action);
          }
          if (difficulty.useAlphaBeta) {
            if (best < localBeta) localBeta = best;
            if (localBeta <= localAlpha) break;
          }
        }

        if (cancelled || timedOut) break;
      }

      if (!cancelled && !timedOut && difficulty.useAlphaBeta) {
        if (tt.size >= MAX_TT_ENTRIES) {
          tt.clear();
        }
        const flag: TTFlag = best <= origAlpha ? 'upper' : best >= origBeta ? 'lower' : 'exact';
        tt.set(
          key,
          bestMoveKey !== undefined
            ? { depth, score: best, flag, bestMove: bestMoveKey }
            : { depth, score: best, flag },
        );
      }

      return best;
    };

    let rootActions = [...this.actionGenerator.generateMoves(engine)];
    if (rootActions.length === 0) {
      return {
        action: null,
        score: this.evaluator.evaluate(engine, personality),
        depthReached: 0,
        nodesEvaluated: 0,
        cancelled: false,
      };
    }

    // Safe immediate fallback to first legal action
    let bestAction: MoveAction = rootActions[0]?.action ?? { type: 'move', from: '', to: '' };
    let bestScore = maximizing ? -Infinity : Infinity;
    let depthReached = 0;

    for (let depth = 1; depth <= difficulty.maxDepth; depth += 1) {
      const workEngine = engine.clone();
      let depthBestAction: MoveAction = bestAction;
      let depthBestScore = maximizing ? -Infinity : Infinity;
      let depthCompleted = true;

      for (const candidate of rootActions) {
        if (shouldStop()) {
          depthCompleted = false;
          break;
        }
        const moved = workEngine.makeMove(toMoveInput(candidate.action));
        if (!moved) continue;

        let score = minimax(workEngine, depth - 1, 1, -Infinity, Infinity, !maximizing);
        workEngine.undo();

        if (candidate.move.isCapture) {
          score += maximizing ? personality.captureBonus : -personality.captureBonus;
        }

        const noiseScale = difficulty.noise * (0.35 + personality.randomnessFactor);
        if (noiseScale > 0) {
          score += (rng() * 2 - 1) * noiseScale;
        }

        if (maximizing ? score > depthBestScore : score < depthBestScore) {
          depthBestScore = score;
          depthBestAction = candidate.action;
        }
      }

      if (depthCompleted) {
        bestAction = depthBestAction;
        bestScore = depthBestScore;
        depthReached = depth;

        // Move the iteration's best action to the front for faster cutoffs next iteration
        const bestKey = moveKey(bestAction);
        const bestIdx = rootActions.findIndex((c) => moveKey(c.action) === bestKey);
        if (bestIdx > 0) {
          const [picked] = rootActions.splice(bestIdx, 1);
          if (picked) {
            rootActions = [picked, ...rootActions];
          }
        }
      } else {
        break;
      }
    }

    return {
      action: bestAction,
      score: bestScore,
      depthReached,
      nodesEvaluated,
      cancelled,
    };
  }
}
