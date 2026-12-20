import { useState } from 'react';
import type { LocalRoomServer } from '@/services/multiplayer/LocalRoomServer';

interface MultiplayerPanelProps {
  server: LocalRoomServer;
  onSyncStatus: (message: string) => void;
}

export function MultiplayerPanel({ server, onSyncStatus }: MultiplayerPanelProps) {
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [joinInput, setJoinInput] = useState('');
  const [reconnectToken, setReconnectToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  const handleCreate = () => {
    const res = server.handleMessage({ type: 'create_room', playerId: 'local-p1' });
    if (res.type === 'room_joined') {
      setRoomCode(res.room.roomCode);
      setReconnectToken(res.reconnectToken);
      setRole(res.role);
      onSyncStatus(`Room ${res.room.roomCode} created (${res.role.toUpperCase()}).`);
    }
  };

  const handleJoin = () => {
    const target = joinInput.trim();
    if (!target) return;
    const res = server.handleMessage({
      type: 'join_room',
      roomCode: target,
      playerId: 'local-p2',
    });
    if (res.type === 'room_joined') {
      setRoomCode(res.room.roomCode);
      setReconnectToken(res.reconnectToken);
      setRole(res.role);
      onSyncStatus(`Joined ${res.room.roomCode} as ${res.role}.`);
    } else if (res.type === 'error') {
      onSyncStatus(res.message);
    }
  };

  const handleReconnect = () => {
    if (!roomCode || !reconnectToken) return;
    const res = server.handleMessage({
      type: 'reconnect',
      roomCode,
      reconnectToken,
    });
    if (res.type === 'room_joined') {
      onSyncStatus(`Reconnected to ${res.room.roomCode} (moves: ${String(res.room.moveCount)}).`);
    } else if (res.type === 'error') {
      onSyncStatus(res.message);
    }
  };

  return (
    <div className="controls-card" aria-label="Multiplayer lobby">
      <h2 className="section-heading">Multiplayer Room</h2>
      <div className="field-group">
        {roomCode ? (
          <p className="chaos-meta">
            Room: <strong>{roomCode}</strong> &middot; Role: <strong>{role}</strong>
          </p>
        ) : (
          <p className="chaos-meta">Local authoritative room lobby (WS-ready).</p>
        )}

        <div className="controls-row">
          <button type="button" className="btn btn-primary" onClick={handleCreate}>
            Create Room
          </button>
          {reconnectToken && (
            <button type="button" className="btn btn-secondary" onClick={handleReconnect}>
              Reconnect
            </button>
          )}
        </div>

        <div className="controls-row">
          <input
            type="text"
            className="select-input"
            aria-label="Room code"
            placeholder="CC-1001"
            value={joinInput}
            onChange={(event) => {
              setJoinInput(event.target.value);
            }}
          />
          <button type="button" className="btn btn-secondary" onClick={handleJoin}>
            Join
          </button>
        </div>
      </div>
    </div>
  );
}
