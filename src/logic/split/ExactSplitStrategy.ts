import type { ExactSplit } from '../../models/split';
import type { Shares } from './LeftoverPaisaDistributor';
import { formatPeopleCount } from './SplitStrategy';
import type { SplitStrategy } from './SplitStrategy';

/** Uses exact pre-assigned paisa shares per member. */
export class ExactSplitStrategy implements SplitStrategy {
  private readonly split: ExactSplit;

  constructor(split: ExactSplit) {
    this.split = split;
  }

  computeShares(): Shares {
    return { ...this.split.shares };
  }

  describe(): string {
    return `Exact amounts, ${formatPeopleCount(Object.keys(this.split.shares).length)}`;
  }
}
