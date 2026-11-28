import { describe, expect, it } from 'vitest';
import { SAMPLE_EXPENSES, SAMPLE_MEMBERS } from '../data/sampleData';
import { EXPENSES_STORAGE_KEY, loadExpenses, saveExpenses } from '../logic/storage';
import type { StorageLike } from '../logic/storage';
import type { Expense } from '../models/expense';

function memoryStorage(initial: Record<string, string> = {}): StorageLike {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

const brokenStorage: StorageLike = {
  getItem: () => {
    throw new Error('storage is blocked');
  },
  setItem: () => {
    throw new Error('storage is full');
  },
};

describe('sample data', () => {
  it('has 5 members and 6 expenses that match the types', () => {
    expect(SAMPLE_MEMBERS).toHaveLength(5);
    expect(SAMPLE_EXPENSES).toHaveLength(6);
  });
});

describe('loadExpenses', () => {
  it('starts from the sample data when nothing is saved', () => {
    const loaded = loadExpenses(memoryStorage(), SAMPLE_EXPENSES);
    expect(loaded).toEqual(SAMPLE_EXPENSES);
  });

  it('returns a copy, so changing the result never changes the sample data', () => {
    const loaded = loadExpenses(memoryStorage(), SAMPLE_EXPENSES);
    loaded.pop();
    expect(SAMPLE_EXPENSES).toHaveLength(6);
  });

  it('brings back what was saved', () => {
    const storage = memoryStorage();
    const kept: Expense[] = SAMPLE_EXPENSES.slice(0, 2);
    expect(saveExpenses(storage, kept)).toBe(true);
    expect(loadExpenses(storage, SAMPLE_EXPENSES)).toEqual(kept);
  });

  it('keeps an empty list empty instead of bringing the sample data back', () => {
    const storage = memoryStorage();
    saveExpenses(storage, []);
    expect(loadExpenses(storage, SAMPLE_EXPENSES)).toEqual([]);
  });

  it('falls back to the sample data when the saved text is not JSON', () => {
    const storage = memoryStorage({ [EXPENSES_STORAGE_KEY]: '{not json' });
    expect(loadExpenses(storage, SAMPLE_EXPENSES)).toEqual(SAMPLE_EXPENSES);
  });

  it('falls back when the saved JSON has the wrong shape', () => {
    const notAList = memoryStorage({ [EXPENSES_STORAGE_KEY]: '{"a":1}' });
    expect(loadExpenses(notAList, SAMPLE_EXPENSES)).toEqual(SAMPLE_EXPENSES);

    const badExpense = memoryStorage({
      [EXPENSES_STORAGE_KEY]: JSON.stringify([{ id: 'e1', description: 'No other fields' }]),
    });
    expect(loadExpenses(badExpense, SAMPLE_EXPENSES)).toEqual(SAMPLE_EXPENSES);
  });

  it('falls back when an amount is not a whole number of paise', () => {
    const [first] = SAMPLE_EXPENSES;
    const saved = JSON.stringify([{ ...first, amount: 12.5 }]);
    const storage = memoryStorage({ [EXPENSES_STORAGE_KEY]: saved });
    expect(loadExpenses(storage, SAMPLE_EXPENSES)).toEqual(SAMPLE_EXPENSES);
  });

  it('falls back when the browser blocks storage', () => {
    expect(loadExpenses(brokenStorage, SAMPLE_EXPENSES)).toEqual(SAMPLE_EXPENSES);
  });
});

describe('saveExpenses', () => {
  it('reports false when the browser refuses to save', () => {
    expect(saveExpenses(brokenStorage, SAMPLE_EXPENSES)).toBe(false);
  });
});
