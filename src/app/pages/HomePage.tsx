import { useEffect, useMemo, useRef, useState } from 'react';
import { AiWorkerClient } from '@/ai/workers/AiWorkerClient';
import { AiSettingsPanel } from '@/app/components/AiSettingsPanel';
import { BoardPresetPanel } from '@/app/components/BoardPresetPanel';
import { ChaosPanel } from '@/app/components/ChaosPanel';
import { MoveHistory } from '@/app/components/MoveHistory';
import { PromotionPicker } from '@/app/components/PromotionPicker';
import { BOARD_PRESETS, type BoardPresetId } from '@/core/board/boardOps';
import { DynamicBoardEngine } from '@/core/board/DynamicBoardEngine';
import type { EnvironmentId } from '@/core/chaos/environments/standardEnvironments';
import { ChaosEngine } from '@/core/chaos/events/ChaosEngine';
import { registerStandardChaosContent } from '@/core/chaos/registerStandardContent';
import { evaluateVictory, type VictoryOutcome } from '@/core/rules/VictoryEvaluator';
import { GameController } from '@/core/state/GameController';
import { ChessBoard } from '@/rendering/board/ChessBoard';
import type {
  AiMatchSettings,
  BoardState,
  GameState,
  LegalMove,
  MoveRecord,
  PieceColor,
  PromotionPieceType,
  PublicChaosState,
} from '@/types';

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

function findCheckedKingSquare(
  board: BoardState,
  turn: PieceColor,
  outcome: VictoryOutcome,
): string | null {
  if (outcome.phase !== 'active' || !outcome.inCheck) return null;
  for (const square of Object.values(board.squares)) {
    if (square.piece?.type === 'k' && square.piece.color === turn) {
      return square.id;
    }
  }
  return null;
}

function formatStatus(turn: PieceColor, outcome: VictoryOutcome): string {
  const turnLabel = turn === 'w' ? 'White' : 'Black';
  if (outcome.phase === 'active') {
    return outcome.inCheck ? `${turnLabel} to move — Check!` : `${turnLabel} to move`;
  }
  switch (outcome.reason) {
    case 'checkmate': {
      const winner = outcome.winner === 'w' ? 'White' : 'Black';
      return `Checkmate — ${winner} wins`;
    }
    case 'center_throne': {
      const winner = outcome.winner === 'w' ? 'White' : 'Black';
      return `Center Throne — ${winner} wins`;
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

function createInitializedChaosEngine(): ChaosEngine {
  const engine = new ChaosEngine({ seed: 2026 });
  registerStandardChaosContent(engine);
  return engine;
}

export function HomePage() {
  const controllerRef = useRef<GameController | null>(null);
  controllerRef.current ??= new GameController();
  const controller = controllerRef.current;

  const dynamicRef = useRef<DynamicBoardEngine | null>(null);
  dynamicRef.current ??= new DynamicBoardEngine('mini-6x6');
  const dynamicEngine = dynamicRef.current;

  const chaosRef = useRef<ChaosEngine | null>(null);
  chaosRef.current ??= createInitializedChaosEngine();
  const chaos = chaosRef.current;

  const aiClientRef = useRef<AiWorkerClient | null>(null);

  const [presetId, setPresetId] = useState<BoardPresetId>('standard-8x8');
  const isDynamic = useMemo(
    () => !BOARD_PRESETS.find((p) => p.id === presetId)?.isStandard,
    [presetId],
  );

  const [gameState, setGameState] = useState<GameState>(() => controller.getState());
  const [dynamicVersion, setDynamicVersion] = useState(0);
  const [chaosEnabled, setChaosEnabled] = useState(true);
  const [environment, setEnvironment] = useState<EnvironmentId>('default');
  const [chaosState, setChaosState] = useState<PublicChaosState>(() => chaos.getPublicState());
  const [aiSettings, setAiSettings] = useState<AiMatchSettings>(DEFAULT_AI_SETTINGS);
  const [aiThinking, setAiThinking] = useState(false);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalMoves, setLegalMoves] = useState<readonly LegalMove[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dynamicBoard = useMemo(
    () => (dynamicVersion >= 0 ? dynamicEngine.getBoard() : dynamicEngine.getBoard()),
    [dynamicEngine, dynamicVersion],
  );
  const activeBoard: BoardState = isDynamic ? dynamicBoard : gameState.board;
  const activeTurn: PieceColor = isDynamic ? dynamicEngine.getTurn() : gameState.turn;
  const activeHistory: readonly MoveRecord[] = isDynamic
    ? dynamicEngine.getHistory()
    : gameState.history;
  const baseStatus = isDynamic ? dynamicEngine.getStatus() : gameState.status;

  const outcome = useMemo(
    () => evaluateVictory(baseStatus, activeBoard, chaosEnabled),
    [baseStatus, activeBoard, chaosEnabled],
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-environment', environment);
    chaos.setEnvironment(environment === 'default' ? null : environment);
    setChaosState(chaos.getPublicState());
  }, [chaos, environment]);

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
      isDynamic ||
      !client ||
      !aiSettings.enabled ||
      outcome.phase !== 'active' ||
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
          const next = controller.getState();
          if (chaosEnabled) {
            chaos.advanceTurn(next.history.length, next.turn);
            setChaosState(chaos.getPublicState());
          }
          setErrorMessage(null);
          setSelectedSquare(null);
          setLegalMoves([]);
          setGameState(next);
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
  }, [
    aiSettings,
    chaos,
    chaosEnabled,
    controller,
    gameState.fen,
    gameState.turn,
    isDynamic,
    outcome.phase,
  ]);

  const lastMove = activeHistory[activeHistory.length - 1] ?? null;
  const checkedSquare = useMemo(
    () => findCheckedKingSquare(activeBoard, activeTurn, outcome),
    [activeBoard, activeTurn, outcome],
  );
  const statusText = useMemo(() => formatStatus(activeTurn, outcome), [activeTurn, outcome]);

  const clearSelection = () => {
    setSelectedSquare(null);
    setLegalMoves([]);
  };

  const resetChaosState = () => {
    chaos.reset(2026);
    registerStandardChaosContent(chaos);
    chaos.setEnvironment(environment === 'default' ? null : environment);
    setChaosState(chaos.getPublicState());
  };

  const executeMove = (from: string, to: string, promotion?: PromotionPieceType) => {
    const action = promotion
      ? { type: 'move' as const, from, to, promotion }
      : { type: 'move' as const, from, to };

    if (isDynamic) {
      const result = dynamicEngine.makeMove(action);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      if (chaosEnabled) {
        chaos.advanceTurn(dynamicEngine.getHistory().length, dynamicEngine.getTurn());
        setChaosState(chaos.getPublicState());
      }
      setDynamicVersion((v) => v + 1);
      setErrorMessage(null);
      setPendingPromotion(null);
      clearSelection();
      return;
    }

    const result = controller.dispatch(action);
    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }
    const next = controller.getState();
    if (chaosEnabled) {
      chaos.advanceTurn(next.history.length, next.turn);
      setChaosState(chaos.getPublicState());
    }
    setErrorMessage(null);
    setPendingPromotion(null);
    clearSelection();
    setGameState(next);
  };

  const handleSquareClick = (squareId: string) => {
    if (outcome.phase === 'over' || pendingPromotion || aiThinking) return;
    if (!isDynamic && aiSettings.enabled && gameState.turn === aiSettings.aiColor) return;

    if (selectedSquare) {
      const matching = legalMoves.filter((m) => m.to === squareId);
      if (matching.length > 0) {
        if (!isDynamic && matching.some((m) => m.promotion !== undefined)) {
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

    const clickedSquare = activeBoard.squares[squareId];
    if (clickedSquare?.piece?.color === activeTurn) {
      setSelectedSquare(squareId);
      setLegalMoves(
        isDynamic ? dynamicEngine.getLegalMoves(squareId) : controller.getLegalMoves(squareId),
      );
      setErrorMessage(null);
    } else {
      clearSelection();
    }
  };

  const handleUndo = () => {
    aiClientRef.current?.cancel();
    setAiThinking(false);

    if (isDynamic) {
      if (!dynamicEngine.undo()) {
        setErrorMessage('No moves available to undo.');
        return;
      }
      setDynamicVersion((v) => v + 1);
      setErrorMessage(null);
      clearSelection();
      return;
    }

    const first = controller.dispatch({ type: 'undo' });
    if (!first.ok) {
      setErrorMessage(first.error);
      return;
    }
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
    resetChaosState();
    setPendingPromotion(null);
    clearSelection();
    setErrorMessage(null);

    if (isDynamic) {
      dynamicEngine.reset(presetId);
      setDynamicVersion((v) => v + 1);
      return;
    }
    controller.dispatch({ type: 'restart' });
    setGameState(controller.getState());
  };

  const handlePresetChange = (nextPreset: BoardPresetId) => {
    aiClientRef.current?.cancel();
    setAiThinking(false);
    setPresetId(nextPreset);
    resetChaosState();
    setPendingPromotion(null);
    clearSelection();
    setErrorMessage(null);

    if (BOARD_PRESETS.find((p) => p.id === nextPreset)?.isStandard) {
      controller.dispatch({ type: 'restart' });
      setGameState(controller.getState());
    } else {
      dynamicEngine.reset(nextPreset);
      setDynamicVersion((v) => v + 1);
    }
  };

  const handleResize = (deltaFiles: number, deltaRanks: number) => {
    if (!isDynamic) return;
    const evicted = dynamicEngine.resize({
      files: activeBoard.dimensions.files + deltaFiles,
      ranks: activeBoard.dimensions.ranks + deltaRanks,
    });
    setDynamicVersion((v) => v + 1);
    clearSelection();
    setErrorMessage(
      evicted.length > 0 ? `${String(evicted.length)} piece(s) removed by board shrink.` : null,
    );
  };

  const handleActivateAbility = (abilityId: string) => {
    if (!chaosEnabled || outcome.phase === 'over') return;
    chaos.activateAbility(abilityId, activeHistory.length, activeTurn);
    setChaosState(chaos.getPublicState());
  };

  const handlePlayCard = (cardId: string) => {
    if (!chaosEnabled || outcome.phase === 'over') return;
    chaos.playCard(cardId, activeHistory.length, activeTurn);
    setChaosState(chaos.getPublicState());
  };

  return (
    <section className="game-layout" aria-label="Chaos Chess match">
      <div className="board-column">
        <div className="status-banner" role="status" aria-live="polite">
          <span className={`turn-dot ${activeTurn === 'w' ? 'turn-dot--w' : 'turn-dot--b'}`} />
          <span>{statusText}</span>
        </div>

        <ChessBoard
          board={activeBoard}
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
        <BoardPresetPanel
          presetId={presetId}
          dimensions={activeBoard.dimensions}
          isDynamic={isDynamic}
          onPresetChange={handlePresetChange}
          onResize={handleResize}
        />

        <ChaosPanel
          enabled={chaosEnabled}
          environment={environment}
          chaosState={chaosState}
          disabled={outcome.phase === 'over'}
          onToggle={setChaosEnabled}
          onEnvironmentChange={setEnvironment}
          onActivateAbility={handleActivateAbility}
          onPlayCard={handlePlayCard}
        />

        {!isDynamic && (
          <AiSettingsPanel
            settings={aiSettings}
            thinking={aiThinking}
            onChange={(next) => {
              aiClientRef.current?.cancel();
              setAiSettings(next);
            }}
          />
        )}

        <div className="controls-card">
          <h2 className="section-heading">Controls</h2>
          <div className="controls-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleUndo}
              disabled={activeHistory.length === 0}
            >
              Undo
            </button>
            <button type="button" className="btn btn-primary" onClick={handleRestart}>
              Restart
            </button>
          </div>
        </div>

        <MoveHistory history={activeHistory} />
      </aside>

      {pendingPromotion && (
        <PromotionPicker
          color={activeTurn}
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
