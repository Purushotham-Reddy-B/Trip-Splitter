import { CATEGORIES } from '../../models/expense';
import type { Category, Expense } from '../../models/expense';
import type { Member } from '../../models/member';
import type { Split } from '../../models/split';

/** Runtime type guards for external JSON and localStorage payloads. */
export class TypeGuards {
  isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  isCategory(value: unknown): value is Category {
    return CATEGORIES.some((category) => category === value);
  }

  private isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item: unknown) => typeof item === 'string');
  }

  private isNumberRecord(value: unknown): value is Record<string, number> {
    return (
      this.isRecord(value) &&
      Object.values(value).every((item) => typeof item === 'number' && Number.isFinite(item))
    );
  }

  isSplit(value: unknown): value is Split {
    if (!this.isRecord(value)) {
      return false;
    }
    switch (value.type) {
      case 'equal':
        return this.isStringArray(value.memberIds);
      case 'exact':
      case 'percent':
        return this.isNumberRecord(value.shares);
      default:
        return false;
    }
  }

  isMember(value: unknown): value is Member {
    return this.isRecord(value) && typeof value.id === 'string' && typeof value.name === 'string';
  }

  isExpense(value: unknown): value is Expense {
    return (
      this.isRecord(value) &&
      typeof value.id === 'string' &&
      typeof value.description === 'string' &&
      typeof value.amount === 'number' &&
      Number.isInteger(value.amount) &&
      typeof value.paidBy === 'string' &&
      typeof value.date === 'string' &&
      this.isCategory(value.category) &&
      this.isSplit(value.split)
    );
  }

  isMemberList(value: unknown): value is Member[] {
    return Array.isArray(value) && value.every((item) => this.isMember(item));
  }

  isExpenseList(value: unknown): value is Expense[] {
    return Array.isArray(value) && value.every((item) => this.isExpense(item));
  }
}
