import type { Shares } from './LeftoverPaisaDistributor';

/** Polymorphic contract for calculating and describing an expense split. */
export interface SplitStrategy {
  computeShares(amount: number): Shares;
  describe(): string;
}

export function formatPeopleCount(count: number): string {
  return `${count} ${count === 1 ? 'person' : 'people'}`;
}
