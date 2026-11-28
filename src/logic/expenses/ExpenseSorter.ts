import type { Expense } from '../../models/expense';

/** Orders expenses newest date first, preserving last-added-first within the same date. */
export class ExpenseSorter {
  sortNewestFirst(expenses: readonly Expense[]): Expense[] {
    return expenses
      .map((expense, index) => ({ expense, index }))
      .sort((a, b) => b.expense.date.localeCompare(a.expense.date) || b.index - a.index)
      .map(({ expense }) => expense);
  }
}
