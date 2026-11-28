export type SplitType = 'equal' | 'exact' | 'percent';

/** Shared equally between the listed members. */
export interface EqualSplit {
  type: 'equal';
  memberIds: string[];
}

/** Exact share per member, in paise. */
export interface ExactSplit {
  type: 'exact';
  shares: Record<string, number>;
}

/** Share per member as a percentage (up to 2 decimals), e.g. 33.33. */
export interface PercentSplit {
  type: 'percent';
  shares: Record<string, number>;
}

/** Told apart by `type`. */
export type Split = EqualSplit | ExactSplit | PercentSplit;
