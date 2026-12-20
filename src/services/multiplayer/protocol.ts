import type { GameAction } from '@/types/actions';
import type { PieceColor } from '@/types/chess';

export type PlayerRole = PieceColor | 'spectator';

export interface RoomSnapshot {
  readonly roomCode: string;
  readonly fen: string;
  readonly turn: PieceColor;
  readonly moveCount: number;
  readonly players: Readonly<Record<PieceColor, string | null>>;
}

export type ClientMessage =
  | { readonly type: 'create_room'; readonly playerId: string }
  | { readonly type: 'join_room'; readonly roomCode: string; readonly playerId: string }
  | {
      readonly type: 'submit_action';
      readonly roomCode: string;
      readonly playerId: string;
      readonly action: GameAction;
    }
  | { readonly type: 'reconnect'; readonly roomCode: string; readonly reconnectToken: string };

export type ServerMessage =
  | {
      readonly type: 'room_joined';
      readonly room: RoomSnapshot;
      readonly role: PlayerRole;
      readonly reconnectToken: string;
    }
  | { readonly type: 'room_state'; readonly room: RoomSnapshot }
  | { readonly type: 'error'; readonly code: string; readonly message: string };
