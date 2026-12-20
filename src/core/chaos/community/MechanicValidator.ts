import {
  ALLOWED_EFFECT_KEYS,
  type CustomMechanicPack,
  type DeclarativeEffect,
} from '@/core/chaos/community/MechanicSchema';

const ALLOWED_CATEGORIES = new Set([
  'random_event',
  'special_ability',
  'board_modification',
  'piece_transformation',
  'card_modifier',
  'rule_modification',
  'environmental_effect',
]);

const ALLOWED_CONFLICTS = new Set(['override', 'stack', 'ignore', 'replace_by_priority']);
const ALLOWED_EFFECT_SET = new Set<string>(ALLOWED_EFFECT_KEYS);
const ID_PATTERN = /^[a-z0-9][a-z0-9-_]{2,48}$/;
const FORBIDDEN_KEYS = new Set(['script', 'code', 'eval', 'fn', 'handler', '__proto__']);

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly pack?: CustomMechanicPack;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasForbiddenKey(obj: unknown, path: string, errors: string[]): void {
  if (Array.isArray(obj)) {
    obj.forEach((item, index) => {
      hasForbiddenKey(item, `${path}[${String(index)}]`, errors);
    });
    return;
  }
  if (!isRecord(obj)) return;
  for (const [key, val] of Object.entries(obj)) {
    if (FORBIDDEN_KEYS.has(key)) {
      errors.push(`Forbidden executable key "${key}" at ${path}.${key}.`);
    }
    hasForbiddenKey(val, `${path}.${key}`, errors);
  }
}

function validateEffect(raw: unknown, path: string, errors: string[]): raw is DeclarativeEffect {
  if (!isRecord(raw)) {
    errors.push(`${path} must be an object.`);
    return false;
  }
  if (typeof raw.effectKey !== 'string' || !ALLOWED_EFFECT_SET.has(raw.effectKey)) {
    errors.push(`${path}.effectKey must be one of the sandboxed effect operations.`);
  }
  if (typeof raw.priority !== 'number' || raw.priority < 0 || raw.priority > 100) {
    errors.push(`${path}.priority must be a number between 0 and 100.`);
  }
  if (
    raw.durationTurns !== null &&
    (typeof raw.durationTurns !== 'number' || raw.durationTurns < 1 || raw.durationTurns > 20)
  ) {
    errors.push(`${path}.durationTurns must be null or between 1 and 20.`);
  }
  if (typeof raw.conflictStrategy !== 'string' || !ALLOWED_CONFLICTS.has(raw.conflictStrategy)) {
    errors.push(`${path}.conflictStrategy is invalid.`);
  }
  if (raw.visibility !== 'public' && raw.visibility !== 'hidden') {
    errors.push(`${path}.visibility must be "public" or "hidden".`);
  }
  return true;
}

export function validateCustomMechanicPack(input: unknown): ValidationResult {
  const errors: string[] = [];
  if (!isRecord(input)) {
    return { valid: false, errors: ['Pack must be a JSON object.'] };
  }

  hasForbiddenKey(input, 'pack', errors);

  if (input.schemaVersion !== 1) errors.push('schemaVersion must equal 1.');
  if (typeof input.packId !== 'string' || !ID_PATTERN.test(input.packId)) {
    errors.push('packId must match /^[a-z0-9][a-z0-9-_]{2,48}$/.');
  }
  if (typeof input.name !== 'string' || input.name.trim().length < 2) {
    errors.push('name must be at least 2 characters.');
  }
  if (typeof input.author !== 'string' || input.author.trim().length < 1) {
    errors.push('author is required.');
  }

  const events = Array.isArray(input.events) ? input.events : null;
  const abilities = Array.isArray(input.abilities) ? input.abilities : null;
  if (!events) errors.push('events must be an array.');
  if (!abilities) errors.push('abilities must be an array.');
  if (events && events.length > 20) errors.push('Maximum 20 events per pack.');
  if (abilities && abilities.length > 20) errors.push('Maximum 20 abilities per pack.');

  events?.forEach((evt: unknown, idx) => {
    const path = `events[${String(idx)}]`;
    if (!isRecord(evt)) {
      errors.push(`${path} must be an object.`);
      return;
    }
    if (typeof evt.id !== 'string' || !ID_PATTERN.test(evt.id)) errors.push(`${path}.id invalid.`);
    if (typeof evt.name !== 'string' || !evt.name.trim()) errors.push(`${path}.name required.`);
    if (typeof evt.category !== 'string' || !ALLOWED_CATEGORIES.has(evt.category)) {
      errors.push(`${path}.category invalid.`);
    }
    if (typeof evt.intervalTurns !== 'number' || evt.intervalTurns < 1 || evt.intervalTurns > 50) {
      errors.push(`${path}.intervalTurns must be 1..50.`);
    }
    if (!Array.isArray(evt.effects) || evt.effects.length === 0) {
      errors.push(`${path}.effects must be a non-empty array.`);
    } else {
      evt.effects.forEach((eff: unknown, eIdx) => {
        validateEffect(eff, `${path}.effects[${String(eIdx)}]`, errors);
      });
    }
  });

  abilities?.forEach((ab: unknown, idx) => {
    const path = `abilities[${String(idx)}]`;
    if (!isRecord(ab)) {
      errors.push(`${path} must be an object.`);
      return;
    }
    if (typeof ab.id !== 'string' || !ID_PATTERN.test(ab.id)) errors.push(`${path}.id invalid.`);
    if (typeof ab.name !== 'string' || !ab.name.trim()) errors.push(`${path}.name required.`);
    if (typeof ab.category !== 'string' || !ALLOWED_CATEGORIES.has(ab.category)) {
      errors.push(`${path}.category invalid.`);
    }
    if (typeof ab.cooldownTurns !== 'number' || ab.cooldownTurns < 0 || ab.cooldownTurns > 20) {
      errors.push(`${path}.cooldownTurns must be 0..20.`);
    }
    if (!Array.isArray(ab.effects) || ab.effects.length === 0) {
      errors.push(`${path}.effects must be a non-empty array.`);
    } else {
      ab.effects.forEach((eff: unknown, eIdx) => {
        validateEffect(eff, `${path}.effects[${String(eIdx)}]`, errors);
      });
    }
  });

  if (errors.length > 0) return { valid: false, errors };
  return { valid: true, errors: [], pack: input as unknown as CustomMechanicPack };
}
