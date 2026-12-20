import { describe, expect, it } from 'vitest';
import { LocalRoomServer } from '@/services/multiplayer/LocalRoomServer';

describe('Phase 10 Multiplayer Room Server', () => {
  it('creates rooms, assigns player roles, enforces turns, and supports reconnect', () => {
    const server = new LocalRoomServer();

    const created = server.handleMessage({ type: 'create_room', playerId: 'alice' });
    expect(created.type).toBe('room_joined');
    if (created.type !== 'room_joined') return;
    const roomCode = created.room.roomCode;
    const { reconnectToken } = created;

    const joined = server.handleMessage({ type: 'join_room', roomCode, playerId: 'bob' });
    expect(joined.type).toBe('room_joined');
    if (joined.type === 'room_joined') {
      expect(joined.role).toBe('b');
    }

    // Bob cannot move on White's turn
    const wrongTurn = server.handleMessage({
      type: 'submit_action',
      roomCode,
      playerId: 'bob',
      action: { type: 'move', from: 'e7', to: 'e5' },
    });
    expect(wrongTurn.type).toBe('error');

    // Alice plays e2-e4
    const valid = server.handleMessage({
      type: 'submit_action',
      roomCode,
      playerId: 'alice',
      action: { type: 'move', from: 'e2', to: 'e4' },
    });
    expect(valid.type).toBe('room_state');
    if (valid.type === 'room_state') {
      expect(valid.room.moveCount).toBe(1);
      expect(valid.room.turn).toBe('b');
    }

    // Reconnect restores authoritative state
    const reconnected = server.handleMessage({
      type: 'reconnect',
      roomCode,
      reconnectToken,
    });
    expect(reconnected.type).toBe('room_joined');
    if (reconnected.type === 'room_joined') {
      expect(reconnected.room.moveCount).toBe(1);
    }
  });
});
