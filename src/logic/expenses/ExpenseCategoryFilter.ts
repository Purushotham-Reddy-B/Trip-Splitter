import type { Category, Expense } from '../../models/expense';
import { TypeGuards } from '../guards/TypeGuards';

export type CategoryFilter = Category | 'All';

/** Filters expenses by category and parses raw filter selections safely. */
export class ExpenseCategoryFilter {
  private readonly guards: TypeGuards;

  constructor(guards: TypeGuards = new TypeGuards()) {
    this.guards = guards;
  }

  filter(expenses: readonly Expense[], categoryFilter: CategoryFilter): Expense[] {
    return categoryFilter === 'All'
      ? [...expenses]
      : expenses.filter((expense) => expense.category === categoryFilter);
  }

  parse(value: string): CategoryFilter {
    return value === 'All' || this.guards.isCategory(value) ? value : 'All';
  }
}
