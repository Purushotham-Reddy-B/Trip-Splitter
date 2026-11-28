import type { EqualSplit } from '../../models/split';
import { LeftoverPaisaDistributor } from './LeftoverPaisaDistributor';
import type { Shares } from './LeftoverPaisaDistributor';
import { formatPeopleCount } from './SplitStrategy';
import type { SplitStrategy } from './SplitStrategy';

/** Splits an amount equally across unique selected member IDs. */
export class EqualSplitStrategy implements SplitStrategy {
  private readonly split: EqualSplit;
  private readonly distributor: LeftoverPaisaDistributor;

  constructor(split: EqualSplit, distributor: LeftoverPaisaDistributor = new LeftoverPaisaDistributor()) {
    this.split = split;
    this.distributor = distributor;
  }

  computeShares(amount: number): Shares {
    const ids = [...new Set(this.split.memberIds)];
    if (ids.length === 0) {
      return {};
    }
    const base = Math.floor(amount / ids.length);
    return this.distributor.distribute(
      ids,
      ids.map(() => base),
      amount,
    );
  }

  describe(): string {
    return `Equally, ${formatPeopleCount(this.split.memberIds.length)}`;
  }
}
