export type EnvironmentId = 'default' | 'ice' | 'fire';

export interface EnvironmentDefinition {
  readonly id: EnvironmentId;
  readonly name: string;
  readonly description: string;
}

export const STANDARD_ENVIRONMENTS: readonly EnvironmentDefinition[] = [
  {
    id: 'default',
    name: 'Classic',
    description: 'Neutral minimalist slate palette.',
  },
  {
    id: 'ice',
    name: 'Ice',
    description: 'Cool frost palette favoring crystalline clarity.',
  },
  {
    id: 'fire',
    name: 'Fire',
    description: 'Warm ember accents with high contrast.',
  },
];
