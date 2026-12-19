import { ActionGenerator } from '@/ai/agents/ActionGenerator';
import { PositionEvaluator } from '@/ai/evaluation/PositionEvaluator';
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

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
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

    const minimax = (
      node: ChessEngine,
      depth: number,
      alpha: number,
      beta: number,
      isMax: boolean,
    ): number => {
      nodesEvaluated += 1;
      if (shouldStop()) {
        return this.evaluator.evaluate(node, personality);
      }
      const status = node.getStatus();
      if (depth === 0 || status.phase === 'over') {
        return this.evaluator.evaluate(node, personality);
      }

      const candidates = this.actionGenerator.generateMoves(node);
      if (candidates.length === 0) {
        return this.evaluator.evaluate(node, personality);
      }

      let best = isMax ? -Infinity : Infinity;
      let localAlpha = alpha;
      let localBeta = beta;

      for (const candidate of candidates) {
        const moveInput = candidate.action.promotion
          ? {
              from: candidate.action.from,
              to: candidate.action.to,
              promotion: candidate.action.promotion,
            }
          : { from: candidate.action.from, to: candidate.action.to };
        const moved = node.makeMove(moveInput);
        if (!moved) continue;

        const score = minimax(node, depth - 1, localAlpha, localBeta, !isMax);
        node.undo();

        if (isMax) {
          if (score > best) best = score;
          if (difficulty.useAlphaBeta) {
            if (best > localAlpha) localAlpha = best;
            if (localBeta <= localAlpha) break;
          }
        } else {
          if (score < best) best = score;
          if (difficulty.useAlphaBeta) {
            if (best < localBeta) localBeta = best;
            if (localBeta <= localAlpha) break;
          }
        }

        if (cancelled || timedOut) break;
      }

      return best;
    };

    const rootActions = this.actionGenerator.generateMoves(engine);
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
        const moveInput = candidate.action.promotion
          ? {
              from: candidate.action.from,
              to: candidate.action.to,
              promotion: candidate.action.promotion,
            }
          : { from: candidate.action.from, to: candidate.action.to };
        const moved = workEngine.makeMove(moveInput);
        if (!moved) continue;

        let score = minimax(workEngine, depth - 1, -Infinity, Infinity, !maximizing);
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
