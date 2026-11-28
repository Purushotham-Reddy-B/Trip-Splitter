import type { Expense } from '../../models/expense';
import type { Member } from '../../models/member';
import { SplitStrategyFactory } from '../split/SplitStrategyFactory';

/** Paise per member id. Positive means the member gets money back. */
export type Balances = Record<string, number>;

/** Computes net zero-sum member balances across a list of expenses. */
export class BalanceCalculator {
  private readonly splitFactory: SplitStrategyFactory;

  constructor(splitFactory: SplitStrategyFactory = new SplitStrategyFactory()) {
    this.splitFactory = splitFactory;
  }

  private addTo(balances: Balances, memberId: string, delta: number): void {
    balances[memberId] = (balances[memberId] ?? 0) + delta;
  }

  compute(members: readonly Member[], expenses: readonly Expense[]): Balances {
    const balances: Balances = {};
    for (const member of members) {
      balances[member.id] = 0;
    }
    for (const expense of expenses) {
      this.addTo(balances, expense.paidBy, expense.amount);
      const shares = this.splitFactory.create(expense.split).computeShares(expense.amount);
      for (const [memberId, share] of Object.entries(shares)) {
        this.addTo(balances, memberId, -share);
      }
    }
    return balances;
  }
}
