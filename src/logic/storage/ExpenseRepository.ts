import type { Expense } from '../../models/expense';
import { TypeGuards } from '../guards/TypeGuards';

export const EXPENSES_STORAGE_KEY = 'trip-splitter:expenses:v1';

/** Minimal storage contract matching the Web Storage methods we use. */
export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

/** Reads and writes validated expense lists to a StorageLike backend. */
export class ExpenseRepository {
  private readonly storage: StorageLike;
  private readonly guards: TypeGuards;
  private readonly key: string;

  constructor(storage: StorageLike, key: string = EXPENSES_STORAGE_KEY, guards: TypeGuards = new TypeGuards()) {
    this.storage = storage;
    this.key = key;
    this.guards = guards;
  }

  load(fallback: readonly Expense[]): Expense[] {
    try {
      const saved = this.storage.getItem(this.key);
      if (saved === null) {
        return [...fallback];
      }
      const parsed: unknown = JSON.parse(saved);
      return this.guards.isExpenseList(parsed) ? parsed : [...fallback];
    } catch {
      return [...fallback];
    }
  }

  save(expenses: readonly Expense[]): boolean {
    try {
      this.storage.setItem(this.key, JSON.stringify(expenses));
      return true;
    } catch {
      return false;
    }
  }
}
