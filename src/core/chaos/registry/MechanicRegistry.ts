import type { AbilityDefinition, CardDefinition, ChaosEventDefinition } from '@/types/chaos';

export interface Identifiable {
  readonly id: string;
}

export class MechanicRegistry<T extends Identifiable> {
  private readonly items = new Map<string, T>();

  register(item: T): void {
    if (this.items.has(item.id)) {
      throw new Error(`Mechanic with id "${item.id}" is already registered.`);
    }
    this.items.set(item.id, item);
  }

  unregister(id: string): boolean {
    return this.items.delete(id);
  }

  get(id: string): T | undefined {
    return this.items.get(id);
  }

  has(id: string): boolean {
    return this.items.has(id);
  }

  list(): readonly T[] {
    return Array.from(this.items.values());
  }

  clear(): void {
    this.items.clear();
  }
}

export interface ChaosRegistries {
  readonly events: MechanicRegistry<ChaosEventDefinition>;
  readonly abilities: MechanicRegistry<AbilityDefinition>;
  readonly cards: MechanicRegistry<CardDefinition>;
}

export function createChaosRegistries(): ChaosRegistries {
  return {
    events: new MechanicRegistry<ChaosEventDefinition>(),
    abilities: new MechanicRegistry<AbilityDefinition>(),
    cards: new MechanicRegistry<CardDefinition>(),
  };
}
