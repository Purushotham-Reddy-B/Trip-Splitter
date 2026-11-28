import type { Category, Expense } from '../models/expense';
import type { Member } from '../models/member';
import type { Split } from '../models/split';
import { TypeGuards } from './guards/TypeGuards';

export { TypeGuards };

const guards = new TypeGuards();

export function isRecord(value: unknown): value is Record<string, unknown> {
  return guards.isRecord(value);
}

export function isCategory(value: unknown): value is Category {
  return guards.isCategory(value);
}

export function isSplit(value: unknown): value is Split {
  return guards.isSplit(value);
}

export function isMember(value: unknown): value is Member {
  return guards.isMember(value);
}

export function isExpense(value: unknown): value is Expense {
  return guards.isExpense(value);
}

export function isMemberList(value: unknown): value is Member[] {
  return guards.isMemberList(value);
}

export function isExpenseList(value: unknown): value is Expense[] {
  return guards.isExpenseList(value);
}
