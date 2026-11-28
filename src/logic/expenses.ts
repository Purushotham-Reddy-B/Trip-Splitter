import type { Expense } from '../models/expense';
import { ExpenseCategoryFilter } from './expenses/ExpenseCategoryFilter';
import type { CategoryFilter } from './expenses/ExpenseCategoryFilter';
import { ExpenseSorter } from './expenses/ExpenseSorter';
import { ExpenseTotalCalculator } from './expenses/ExpenseTotalCalculator';

export type { CategoryFilter };
export { ExpenseCategoryFilter, ExpenseSorter, ExpenseTotalCalculator };

const sorter = new ExpenseSorter();
const categoryFilter = new ExpenseCategoryFilter();
const totalCalculator = new ExpenseTotalCalculator();

export function sortNewestFirst(expenses: readonly Expense[]): Expense[] {
  return sorter.sortNewestFirst(expenses);
}

export function filterByCategory(expenses: readonly Expense[], filter: CategoryFilter): Expense[] {
  return categoryFilter.filter(expenses, filter);
}

export function parseCategoryFilter(value: string): CategoryFilter {
  return categoryFilter.parse(value);
}

export function totalOf(expenses: readonly Expense[]): number {
  return totalCalculator.totalOf(expenses);
}
