import { describe, expect, it } from 'vitest';
import { computeShares, describeSplit, splitEqually } from '../logic/split';

function sum(shares: Record<string, number>): number {
  return Object.values(shares).reduce((total, share) => total + share, 0);
}

describe('splitEqually', () => {
  it('splits ₹100 between 3 as ₹33.34 + ₹33.33 + ₹33.33', () => {
    expect(splitEqually(10000, ['a', 'b', 'c'])).toEqual({ a: 3334, b: 3333, c: 3333 });
  });

  it('gives the leftover paisa to the earliest members in the list', () => {
    expect(splitEqually(1, ['a', 'b', 'c'])).toEqual({ a: 1, b: 0, c: 0 });
    expect(splitEqually(2, ['a', 'b', 'c'])).toEqual({ a: 1, b: 1, c: 0 });
  });

  it('splits evenly when it divides exactly', () => {
    expect(splitEqually(2400000, ['m1', 'm2', 'm3', 'm4', 'm5'])).toEqual({
      m1: 480000,
      m2: 480000,
      m3: 480000,
      m4: 480000,
      m5: 480000,
    });
  });

  it('gives one member everything', () => {
    expect(splitEqually(12345, ['a'])).toEqual({ a: 12345 });
  });

  it('returns nothing for nobody', () => {
    expect(splitEqually(10000, [])).toEqual({});
  });

  it('counts a repeated member once', () => {
    expect(splitEqually(100, ['a', 'a', 'b'])).toEqual({ a: 50, b: 50 });
  });

  it('never loses or invents a paisa, and nobody is more than 1 paisa apart', () => {
    for (let amount = 1; amount <= 300; amount += 1) {
      for (let count = 1; count <= 7; count += 1) {
        const ids = Array.from({ length: count }, (_, index) => `m${index}`);
        const shares = Object.values(splitEqually(amount, ids));
        expect(shares.reduce((total, share) => total + share, 0)).toBe(amount);
        expect(Math.max(...shares) - Math.min(...shares) <= 1).toBe(true);
      }
    }
  });
});

describe('computeShares', () => {
  it('uses exact amounts as given', () => {
    const shares = computeShares(1050000, {
      type: 'exact',
      shares: { m3: 350000, m4: 350000, m5: 350000 },
    });
    expect(shares).toEqual({ m3: 350000, m4: 350000, m5: 350000 });
  });

  it('splits by percentage', () => {
    const shares = computeShares(200000, { type: 'percent', shares: { m5: 50, m1: 25, m2: 25 } });
    expect(shares).toEqual({ m5: 100000, m1: 50000, m2: 50000 });
  });

  it('shares the leftover paise of a percentage split in list order (sample airport cab)', () => {
    const shares = computeShares(149999, {
      type: 'percent',
      shares: { m1: 33.33, m2: 33.33, m3: 33.34 },
    });
    expect(shares).toEqual({ m1: 49995, m2: 49995, m3: 50009 });
    expect(sum(shares)).toBe(149999);
  });

  it('splits ₹100 by 33.33 / 33.33 / 33.34 without losing a paisa', () => {
    const shares = computeShares(10000, {
      type: 'percent',
      shares: { a: 33.33, b: 33.33, c: 33.34 },
    });
    expect(shares).toEqual({ a: 3333, b: 3333, c: 3334 });
  });

  it('delegates equal splits', () => {
    expect(computeShares(10000, { type: 'equal', memberIds: ['a', 'b', 'c'] })).toEqual({
      a: 3334,
      b: 3333,
      c: 3333,
    });
  });

  it('does not change the split it was given', () => {
    const split = { type: 'exact' as const, shares: { a: 100 } };
    computeShares(100, split).a = 999;
    expect(split.shares.a).toBe(100);
  });
});

describe('describeSplit', () => {
  it('describes each split type', () => {
    expect(describeSplit({ type: 'equal', memberIds: ['a', 'b', 'c', 'd'] })).toBe('Equally, 4 people');
    expect(describeSplit({ type: 'equal', memberIds: ['a'] })).toBe('Equally, 1 person');
    expect(describeSplit({ type: 'exact', shares: { a: 1, b: 2, c: 3 } })).toBe('Exact amounts, 3 people');
    expect(describeSplit({ type: 'percent', shares: { a: 50, b: 50 } })).toBe('Percentages, 2 people');
  });
});
