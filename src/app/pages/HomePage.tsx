import { useEffect, useMemo, useRef, useState } from 'react';
import { AiWorkerClient } from '@/ai/workers/AiWorkerClient';
import { AiSettingsPanel } from '@/app/components/AiSettingsPanel';
import { MoveHistory } from '@/app/components/MoveHistory';
import { PromotionPicker } from '@/app/components/PromotionPicker';
import { GameController } from '@/core/state/GameController';
import { ChessBoard } from '@/rendering/board/ChessBoard';
import type { AiMatchSettings, GameState, LegalMove, PromotionPieceType } from '@/types';

interface PendingPromotion {
  from: string;
  to: string;
}

const DEFAULT_AI_SETTINGS: AiMatchSettings = {
  enabled: true,
  aiColor: 'b',
  difficulty: 2,
  personality: 'balanced',
};

function findCheckedKingSquare(state: GameState): string | null {
  if (state.status.phase !== 'active' || !state.status.inCheck) return null;
  for (const square of Object.values(state.board.squares)) {
    if (square.piece?.type === 'k' && square.piece.color === state.turn) {
      return square.id;
    }
  }
  return null;
}

function formatStatus(state: GameState): string {
  const turnLabel = state.turn === 'w' ? 'White' : 'Black';
  if (state.status.phase === 'active') {
    return state.status.inCheck ? `${turnLabel} to move — Check!` : `${turnLabel} to move`;
  }
  switch (state.status.reason) {
    case 'checkmate': {
      const winner = state.status.winner === 'w' ? 'White' : 'Black';
      return `Checkmate — ${winner} wins`;
    }
    case 'stalemate':
      return 'Draw — Stalemate';
    case 'insufficient_material':
      return 'Draw — Insufficient material';
    case 'threefold_repetition':
      return 'Draw — Threefold repetition';
    case 'fifty_move_rule':
      return 'Draw — 50-move rule';
    case 'draw':
      return 'Draw';
  }
}

export function HomePage() {
  const controllerRef = useRef<GameController | null>(null);
  controllerRef.current ??= new GameController();
  const controller = controllerRef.current;

  const aiClientRef = useRef<AiWorkerClient | null>(null);

  const [gameState, setGameState] = useState<GameState>(() => controller.getState());
  const [aiSettings, setAiSettings] = useState<AiMatchSettings>(DEFAULT_AI_SETTINGS);
  const [aiThinking, setAiThinking] = useState(false);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalMoves, setLegalMoves] = useState<readonly LegalMove[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const client = new AiWorkerClient();
    aiClientRef.current = client;
    return () => {
      client.dispose();
      aiClientRef.current = null;
    };
  }, []);

  useEffect(() => {
    const client = aiClientRef.current;
    if (
      !client ||
      !aiSettings.enabled ||
      gameState.status.phase !== 'active' ||
      gameState.turn !== aiSettings.aiColor
    ) {
      setAiThinking(false);
      return;
    }

    let active = true;
    setAiThinking(true);

    void client
      .requestMove({
        fen: gameState.fen,
        difficulty: aiSettings.difficulty,
        personality: aiSettings.personality,
      })
      .then((result) => {
        if (!active || result.cancelled || !result.action) return;
        const dispatchResult = controller.dispatch(result.action);
        if (dispatchResult.ok) {
          setErrorMessage(null);
          setSelectedSquare(null);
          setLegalMoves([]);
          setGameState(controller.getState());
        } else {
          setErrorMessage(dispatchResult.error);
        }
      })
      .finally(() => {
        if (active) setAiThinking(false);
      });

    return () => {
      active = false;
      client.cancel();
    };
  }, [aiSettings, controller, gameState.fen, gameState.status.phase, gameState.turn]);

  const lastMove = gameState.history[gameState.history.length - 1] ?? null;
  const checkedSquare = useMemo(() => findCheckedKingSquare(gameState), [gameState]);
  const statusText = useMemo(() => formatStatus(gameState), [gameState]);

  const clearSelection = () => {
    setSelectedSquare(null);
    setLegalMoves([]);
  };

  const executeMove = (from: string, to: string, promotion?: PromotionPieceType) => {
    const action = promotion
      ? { type: 'move' as const, from, to, promotion }
      : { type: 'move' as const, from, to };
    const result = controller.dispatch(action);
    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }
    setErrorMessage(null);
    setPendingPromotion(null);
    clearSelection();
    setGameState(controller.getState());
  };

  const handleSquareClick = (squareId: string) => {
    if (gameState.status.phase === 'over' || pendingPromotion || aiThinking) return;
    if (aiSettings.enabled && gameState.turn === aiSettings.aiColor) return;

    if (selectedSquare) {
      const matching = legalMoves.filter((m) => m.to === squareId);
      if (matching.length > 0) {
        if (matching.some((m) => m.promotion !== undefined)) {
          setPendingPromotion({ from: selectedSquare, to: squareId });
          return;
        }
        executeMove(selectedSquare, squareId);
        return;
      }
      if (selectedSquare === squareId) {
        clearSelection();
        return;
      }
    }

    const clickedSquare = gameState.board.squares[squareId];
    if (clickedSquare?.piece?.color === gameState.turn) {
      setSelectedSquare(squareId);
      setLegalMoves(controller.getLegalMoves(squareId));
      setErrorMessage(null);
    } else {
      clearSelection();
    }
  };

  const handleUndo = () => {
    aiClientRef.current?.cancel();
    setAiThinking(false);

    const first = controller.dispatch({ type: 'undo' });
    if (!first.ok) {
      setErrorMessage(first.error);
      return;
    }

    // In vs AI mode, revert back to human's turn when possible
    if (aiSettings.enabled && controller.getState().turn === aiSettings.aiColor) {
      controller.dispatch({ type: 'undo' });
    }

    setErrorMessage(null);
    setPendingPromotion(null);
    clearSelection();
    setGameState(controller.getState());
  };

  const handleRestart = () => {
    aiClientRef.current?.cancel();
    setAiThinking(false);
    const result = controller.dispatch({ type: 'restart' });
    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }
    setErrorMessage(null);
    setPendingPromotion(null);
    clearSelection();
    setGameState(controller.getState());
  };

  return (
    <section className="game-layout" aria-label="Standard chess match">
      <div className="board-column">
        <div className="status-banner" role="status" aria-live="polite">
          <span className={`turn-dot ${gameState.turn === 'w' ? 'turn-dot--w' : 'turn-dot--b'}`} />
          <span>{statusText}</span>
        </div>

        <ChessBoard
          board={gameState.board}
          selectedSquare={selectedSquare}
          legalMoves={legalMoves}
          lastMove={lastMove}
          checkedSquare={checkedSquare}
          onSquareClick={handleSquareClick}
        />

        {errorMessage && (
          <p className="error-text" role="alert">
            {errorMessage}
          </p>
        )}
      </div>

      <aside className="side-panel">
        <AiSettingsPanel
          settings={aiSettings}
          thinking={aiThinking}
          onChange={(next) => {
            aiClientRef.current?.cancel();
            setAiSettings(next);
          }}
        />

        <div className="controls-card">
          <h2 className="section-heading">Controls</h2>
          <div className="controls-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleUndo}
              disabled={gameState.history.length === 0}
            >
              Undo
            </button>
            <button type="button" className="btn btn-primary" onClick={handleRestart}>
              Restart
            </button>
          </div>
        </div>

        <MoveHistory history={gameState.history} />
      </aside>

      {pendingPromotion && (
        <PromotionPicker
          color={gameState.turn}
          onSelect={(piece) => {
            executeMove(pendingPromotion.from, pendingPromotion.to, piece);
          }}
          onCancel={() => {
            setPendingPromotion(null);
          }}
        />
      )}
    </section>
  );
}
