import type { Expense } from '../models/expense';
import { EXPENSES_STORAGE_KEY, ExpenseRepository } from './storage/ExpenseRepository';
import type { StorageLike } from './storage/ExpenseRepository';

export type { StorageLike };
export { EXPENSES_STORAGE_KEY, ExpenseRepository };

export function loadExpenses(storage: StorageLike, fallback: readonly Expense[]): Expense[] {
  return new ExpenseRepository(storage).load(fallback);
}

export function saveExpenses(storage: StorageLike, expenses: readonly Expense[]): boolean {
  return new ExpenseRepository(storage).save(expenses);
}
