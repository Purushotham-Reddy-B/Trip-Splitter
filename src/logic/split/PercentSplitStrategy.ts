import type { PercentSplit } from '../../models/split';
import { LeftoverPaisaDistributor } from './LeftoverPaisaDistributor';
import type { Shares } from './LeftoverPaisaDistributor';
import { formatPeopleCount } from './SplitStrategy';
import type { SplitStrategy } from './SplitStrategy';

/** Splits an amount by percentages (up to 2 decimals) using exact integer arithmetic. */
export class PercentSplitStrategy implements SplitStrategy {
  private readonly split: PercentSplit;
  private readonly distributor: LeftoverPaisaDistributor;

  constructor(split: PercentSplit, distributor: LeftoverPaisaDistributor = new LeftoverPaisaDistributor()) {
    this.split = split;
    this.distributor = distributor;
  }

  computeShares(amount: number): Shares {
    const ids = Object.keys(this.split.shares);
    const roundedDown = ids.map((id) => {
      const hundredths = Math.round((this.split.shares[id] ?? 0) * 100);
      const product = amount * hundredths;
      return (product - (product % 10000)) / 10000;
    });
    return this.distributor.distribute(ids, roundedDown, amount);
  }

  describe(): string {
    return `Percentages, ${formatPeopleCount(Object.keys(this.split.shares).length)}`;
  }
}
