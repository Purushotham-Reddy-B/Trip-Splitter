import type { Split } from '../../models/split';
import { EqualSplitStrategy } from './EqualSplitStrategy';
import { ExactSplitStrategy } from './ExactSplitStrategy';
import { LeftoverPaisaDistributor } from './LeftoverPaisaDistributor';
import { PercentSplitStrategy } from './PercentSplitStrategy';
import type { SplitStrategy } from './SplitStrategy';

/** Instantiates the concrete SplitStrategy for a Split discriminated union. */
export class SplitStrategyFactory {
  private readonly distributor: LeftoverPaisaDistributor;

  constructor(distributor: LeftoverPaisaDistributor = new LeftoverPaisaDistributor()) {
    this.distributor = distributor;
  }

  create(split: Split): SplitStrategy {
    switch (split.type) {
      case 'equal':
        return new EqualSplitStrategy(split, this.distributor);
      case 'exact':
        return new ExactSplitStrategy(split);
      case 'percent':
        return new PercentSplitStrategy(split, this.distributor);
    }
  }
}
