import { STANDARD_ABILITIES } from '@/core/chaos/abilities/standardAbilities';
import { STANDARD_CARDS } from '@/core/chaos/cards/standardCards';
import {
  STANDARD_ENVIRONMENTS,
  type EnvironmentId,
} from '@/core/chaos/environments/standardEnvironments';
import type { PublicChaosState } from '@/types/chaos';

interface ChaosPanelProps {
  enabled: boolean;
  environment: EnvironmentId;
  chaosState: PublicChaosState;
  disabled: boolean;
  onToggle: (enabled: boolean) => void;
  onEnvironmentChange: (env: EnvironmentId) => void;
  onActivateAbility: (abilityId: string) => void;
  onPlayCard: (cardId: string) => void;
}

export function ChaosPanel({
  enabled,
  environment,
  chaosState,
  disabled,
  onToggle,
  onEnvironmentChange,
  onActivateAbility,
  onPlayCard,
}: ChaosPanelProps) {
  return (
    <div className="controls-card" aria-label="Chaos mode controls">
      <h2 className="section-heading">Chaos Mode</h2>
      <div className="field-group">
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => {
              onToggle(event.target.checked);
            }}
          />
          <span>Enable Chaos (Center Throne + Events)</span>
        </label>

        <label className="field-label">
          <span>Environment</span>
          <select
            className="select-input"
            value={environment}
            onChange={(event) => {
              onEnvironmentChange(event.target.value as EnvironmentId);
            }}
          >
            {STANDARD_ENVIRONMENTS.map((env) => (
              <option key={env.id} value={env.id}>
                {env.name}
              </option>
            ))}
          </select>
        </label>

        {enabled && (
          <>
            <p className="chaos-meta">
              Active effects: <strong>{chaosState.activeEffects.length}</strong> &middot; Hidden
              queued: <strong>{chaosState.pendingHiddenCount}</strong>
            </p>

            <div>
              <h3 className="chaos-subheading">Abilities</h3>
              <div className="chaos-chip-grid">
                {STANDARD_ABILITIES.map((ability) => (
                  <button
                    key={ability.id}
                    type="button"
                    className="btn chaos-chip"
                    title={ability.description}
                    disabled={disabled}
                    onClick={() => {
                      onActivateAbility(ability.id);
                    }}
                  >
                    {ability.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="chaos-subheading">Cards</h3>
              <div className="chaos-chip-grid">
                {STANDARD_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    className="btn chaos-chip"
                    title={card.description}
                    disabled={disabled}
                    onClick={() => {
                      onPlayCard(card.id);
                    }}
                  >
                    {card.name}
                  </button>
                ))}
              </div>
            </div>

            {chaosState.activeEffects.length > 0 && (
              <div>
                <h3 className="chaos-subheading">Active Effects</h3>
                <ul className="chaos-effect-list">
                  {chaosState.activeEffects.map((effect) => (
                    <li key={effect.id} className="chaos-effect-item">
                      <span>{effect.effectKey}</span>
                      <span className="chaos-duration">
                        {effect.remainingTurns === null ? '∞' : `${String(effect.remainingTurns)}t`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {chaosState.history.length > 0 && (
              <div>
                <h3 className="chaos-subheading">Public Chaos Log</h3>
                <ul className="chaos-log-list">
                  {[...chaosState.history]
                    .reverse()
                    .slice(0, 6)
                    .map((entry) => (
                      <li key={entry.sequence} className="chaos-log-item">
                        T{entry.turnNumber}: {entry.sourceId}
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
