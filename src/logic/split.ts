import type { Split } from '../models/split';
import { EqualSplitStrategy } from './split/EqualSplitStrategy';
import { LeftoverPaisaDistributor } from './split/LeftoverPaisaDistributor';
import type { Shares } from './split/LeftoverPaisaDistributor';
import { PercentSplitStrategy } from './split/PercentSplitStrategy';
import { SplitStrategyFactory } from './split/SplitStrategyFactory';

export type { Shares };
export { EqualSplitStrategy, LeftoverPaisaDistributor, PercentSplitStrategy, SplitStrategyFactory };

const distributor = new LeftoverPaisaDistributor();
const strategyFactory = new SplitStrategyFactory(distributor);

export function splitEqually(amount: number, memberIds: readonly string[]): Shares {
  return new EqualSplitStrategy({ type: 'equal', memberIds: [...memberIds] }, distributor).computeShares(amount);
}

export function splitByPercent(amount: number, percents: Shares): Shares {
  return new PercentSplitStrategy({ type: 'percent', shares: percents }, distributor).computeShares(amount);
}

export function computeShares(amount: number, split: Split): Shares {
  return strategyFactory.create(split).computeShares(amount);
}

export function describeSplit(split: Split): string {
  return strategyFactory.create(split).describe();
}
