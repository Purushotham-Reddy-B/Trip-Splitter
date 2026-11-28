import type { Expense } from '../../models/expense';

/** Sums the total amount in paise across a collection of expenses. */
export class ExpenseTotalCalculator {
  totalOf(expenses: readonly Expense[]): number {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }
}
