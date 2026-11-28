import { describe, expect, it } from 'vitest';
import { SAMPLE_EXPENSES } from '../data/sampleData';
import { filterByCategory, sortNewestFirst, totalOf } from '../logic/expenses';

function ids(expenses: readonly { id: string }[]): string[] {
  return expenses.map((expense) => expense.id);
}

describe('sortNewestFirst', () => {
  it('puts the newest date first and, on the same date, the last added first', () => {
    expect(ids(sortNewestFirst(SAMPLE_EXPENSES))).toEqual(['e6', 'e5', 'e4', 'e3', 'e2', 'e1']);
  });

  it('does not change the list it was given', () => {
    sortNewestFirst(SAMPLE_EXPENSES);
    expect(ids(SAMPLE_EXPENSES)).toEqual(['e1', 'e2', 'e3', 'e4', 'e5', 'e6']);
  });
});

describe('filterByCategory', () => {
  it('keeps everything for "All"', () => {
    expect(ids(filterByCategory(SAMPLE_EXPENSES, 'All'))).toEqual(['e1', 'e2', 'e3', 'e4', 'e5', 'e6']);
  });

  it('keeps only the chosen category', () => {
    expect(ids(filterByCategory(SAMPLE_EXPENSES, 'Food'))).toEqual(['e2', 'e5']);
  });

  it('returns nothing when the category has no expenses', () => {
    expect(filterByCategory(SAMPLE_EXPENSES, 'Other')).toEqual([]);
  });
});

describe('totalOf', () => {
  it('adds up the amounts in paise', () => {
    expect(totalOf(SAMPLE_EXPENSES)).toBe(4224999);
    expect(totalOf(filterByCategory(SAMPLE_EXPENSES, 'Food'))).toBe(425000);
  });

  it('is zero for an empty list', () => {
    expect(totalOf([])).toBe(0);
  });
});
