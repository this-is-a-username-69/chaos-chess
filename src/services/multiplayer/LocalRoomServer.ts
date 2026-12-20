import { GameController } from '@/core/state/GameController';
import type {
  ClientMessage,
  PlayerRole,
  RoomSnapshot,
  ServerMessage,
} from '@/services/multiplayer/protocol';
import type { PieceColor } from '@/types/chess';

interface RoomRecord {
  readonly roomCode: string;
  readonly controller: GameController;
  readonly players: Record<PieceColor, string | null>;
  readonly tokens: Map<string, { playerId: string; role: PlayerRole }>;
}

/**
 * Authoritative in-memory room server implementing the exact protocol planned
 * for the future WebSocket backend. Never trusts client-submitted game state.
 */
export class LocalRoomServer {
  private readonly rooms = new Map<string, RoomRecord>();
  private roomCounter = 1000;
  private tokenCounter = 1;

  handleMessage(message: ClientMessage): ServerMessage {
    switch (message.type) {
      case 'create_room': {
        this.roomCounter += 1;
        const roomCode = `CC-${String(this.roomCounter)}`;
        const token = this.nextToken(roomCode);
        const room: RoomRecord = {
          roomCode,
          controller: new GameController(),
          players: { w: message.playerId, b: null },
          tokens: new Map([[token, { playerId: message.playerId, role: 'w' }]]),
        };
        this.rooms.set(roomCode, room);
        return {
          type: 'room_joined',
          room: this.snapshot(room),
          role: 'w',
          reconnectToken: token,
        };
      }

      case 'join_room': {
        const room = this.rooms.get(message.roomCode);
        if (!room) {
          return { type: 'error', code: 'ROOM_NOT_FOUND', message: 'Room not found.' };
        }
        let role: PlayerRole = 'spectator';
        if (room.players.b === null && room.players.w !== message.playerId) {
          room.players.b = message.playerId;
          role = 'b';
        } else if (room.players.w === message.playerId) {
          role = 'w';
        } else if (room.players.b === message.playerId) {
          role = 'b';
        }
        const token = this.nextToken(room.roomCode);
        room.tokens.set(token, { playerId: message.playerId, role });
        return {
          type: 'room_joined',
          room: this.snapshot(room),
          role,
          reconnectToken: token,
        };
      }

      case 'reconnect': {
        const room = this.rooms.get(message.roomCode);
        if (!room) {
          return { type: 'error', code: 'ROOM_NOT_FOUND', message: 'Room not found.' };
        }
        const session = room.tokens.get(message.reconnectToken);
        if (!session) {
          return { type: 'error', code: 'INVALID_TOKEN', message: 'Reconnect token invalid.' };
        }
        return {
          type: 'room_joined',
          room: this.snapshot(room),
          role: session.role,
          reconnectToken: message.reconnectToken,
        };
      }

      case 'submit_action': {
        const room = this.rooms.get(message.roomCode);
        if (!room) {
          return { type: 'error', code: 'ROOM_NOT_FOUND', message: 'Room not found.' };
        }
        const state = room.controller.getState();
        if (message.action.type === 'move' && room.players[state.turn] !== message.playerId) {
          return { type: 'error', code: 'NOT_YOUR_TURN', message: 'It is not your turn.' };
        }
        const result = room.controller.dispatch(message.action);
        if (!result.ok) {
          return { type: 'error', code: 'INVALID_ACTION', message: result.error };
        }
        return { type: 'room_state', room: this.snapshot(room) };
      }
    }
  }

  private snapshot(room: RoomRecord): RoomSnapshot {
    const state = room.controller.getState();
    return {
      roomCode: room.roomCode,
      fen: state.fen,
      turn: state.turn,
      moveCount: state.history.length,
      players: { w: room.players.w, b: room.players.b },
    };
  }

  private nextToken(roomCode: string): string {
    this.tokenCounter += 1;
    return `${roomCode}-tok-${String(this.tokenCounter)}`;
  }
}
