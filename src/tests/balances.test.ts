import { describe, expect, it } from 'vitest';
import { computeBalances, describeBalance } from '../logic/balances';
import { SAMPLE_EXPENSES, SAMPLE_MEMBERS } from '../data/sampleData';
import type { Expense } from '../models/expense';
import type { Member } from '../models/member';

const MEMBERS: Member[] = [
  { id: 'a', name: 'Asha' },
  { id: 'b', name: 'Bala' },
  { id: 'c', name: 'Chitra' },
];

function makeExpense(overrides: Partial<Expense>): Expense {
  return {
    id: 'x',
    description: 'Test',
    amount: 10000,
    paidBy: 'a',
    date: '2026-03-12',
    category: 'Food',
    split: { type: 'equal', memberIds: ['a', 'b', 'c'] },
    ...overrides,
  };
}

function sum(balances: Record<string, number>): number {
  return Object.values(balances).reduce((total, balance) => total + balance, 0);
}

describe('computeBalances', () => {
  it('starts everyone at zero', () => {
    expect(computeBalances(MEMBERS, [])).toEqual({ a: 0, b: 0, c: 0 });
  });

  it('gives ₹100 split equally between 3 a total of exactly zero', () => {
    const balances = computeBalances(MEMBERS, [makeExpense({ amount: 10000, paidBy: 'a' })]);
    // Asha paid 10000 and owes 3334; Bala and Chitra owe 3333 each.
    expect(balances).toEqual({ a: 6666, b: -3333, c: -3333 });
    expect(sum(balances)).toBe(0);
  });

  it('lets the payer sit outside the split', () => {
    const balances = computeBalances(MEMBERS, [
      makeExpense({ amount: 3000, paidBy: 'a', split: { type: 'equal', memberIds: ['b', 'c'] } }),
    ]);
    expect(balances).toEqual({ a: 3000, b: -1500, c: -1500 });
  });

  it('handles exact and percentage splits', () => {
    const balances = computeBalances(MEMBERS, [
      makeExpense({ amount: 10000, paidBy: 'b', split: { type: 'exact', shares: { a: 2500, c: 7500 } } }),
      makeExpense({ amount: 20000, paidBy: 'c', split: { type: 'percent', shares: { a: 50, b: 50 } } }),
    ]);
    expect(balances).toEqual({ a: -2500 - 10000, b: 10000 - 10000, c: -7500 + 20000 });
    expect(sum(balances)).toBe(0);
  });

  it('adds up to zero for every amount and member count', () => {
    for (let amount = 1; amount <= 200; amount += 1) {
      const balances = computeBalances(MEMBERS, [makeExpense({ amount })]);
      expect(sum(balances)).toBe(0);
    }
  });

  it('matches the hand-worked balances for the sample data', () => {
    const balances = computeBalances(SAMPLE_MEMBERS, SAMPLE_EXPENSES);
    expect(balances).toEqual({
      m1: 1855420,
      m2: -369578,
      m3: 55408,
      m4: -811250,
      m5: -730000,
    });
    expect(sum(balances)).toBe(0);
  });

  it('updates straight away when an expense is removed', () => {
    const withoutVilla = SAMPLE_EXPENSES.filter((expense) => expense.id !== 'e1');
    const balances = computeBalances(SAMPLE_MEMBERS, withoutVilla);
    expect(sum(balances)).toBe(0);
    expect(balances.m1).toBe(1855420 - 2400000 + 480000);
  });
});

describe('describeBalance', () => {
  it('describes money owed to a member', () => {
    expect(describeBalance(125050)).toBe('gets back ₹1,250.50');
  });

  it('describes money a member owes', () => {
    expect(describeBalance(-10000000)).toBe('owes ₹1,00,000.00');
  });

  it('describes a zero balance', () => {
    expect(describeBalance(0)).toBe('settled up');
  });
});
