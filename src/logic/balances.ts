import type { Expense } from '../models/expense';
import type { Member } from '../models/member';
import { BalanceCalculator } from './balances/BalanceCalculator';
import type { Balances } from './balances/BalanceCalculator';
import { BalanceDescriber } from './balances/BalanceDescriber';

export type { Balances };
export { BalanceCalculator, BalanceDescriber };

const calculator = new BalanceCalculator();
const describer = new BalanceDescriber();

export function computeBalances(members: readonly Member[], expenses: readonly Expense[]): Balances {
  return calculator.compute(members, expenses);
}

export function describeBalance(balance: number): string {
  return describer.describe(balance);
}
