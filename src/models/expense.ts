import type { Split } from './split';

export const CATEGORIES = ['Food', 'Travel', 'Stay', 'Activities', 'Other'] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Expense {
  id: string;
  description: string;
  /** In paise: ₹1,250.50 is 125050. */
  amount: number;
  /** A member id. The payer does not have to be part of the split. */
  paidBy: string;
  /** YYYY-MM-DD */
  date: string;
  category: Category;
  split: Split;
}

/** An expense that has passed validation but has no id yet. */
export type NewExpense = Omit<Expense, 'id'>;
