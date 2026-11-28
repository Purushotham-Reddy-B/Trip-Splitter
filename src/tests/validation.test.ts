import { describe, expect, it } from 'vitest';
import { validateExpenseForm } from '../logic/validation';
import type { ExpenseFormValues, FormErrors } from '../models/expenseForm';

const MEMBER_IDS = ['m1', 'm2', 'm3'];
const TODAY = '2026-11-27';

function values(overrides: Partial<ExpenseFormValues> = {}): ExpenseFormValues {
  return {
    description: 'Dinner',
    amount: '900',
    paidBy: 'm1',
    date: '2026-11-20',
    category: 'Food',
    splitType: 'equal',
    equalMemberIds: ['m1', 'm2', 'm3'],
    exactShares: {},
    percentShares: {},
    ...overrides,
  };
}

function errorsFor(form: ExpenseFormValues): FormErrors {
  const result = validateExpenseForm(form, MEMBER_IDS, TODAY);
  if (result.ok) {
    throw new Error('expected validation to fail');
  }
  return result.errors;
}

describe('a valid form', () => {
  it('returns the parsed expense with the amount in paise', () => {
    const result = validateExpenseForm(values(), MEMBER_IDS, TODAY);
    expect(result).toEqual({
      ok: true,
      expense: {
        description: 'Dinner',
        amount: 90000,
        paidBy: 'm1',
        date: '2026-11-20',
        category: 'Food',
        split: { type: 'equal', memberIds: ['m1', 'm2', 'm3'] },
      },
    });
  });

  it('trims the description', () => {
    const result = validateExpenseForm(values({ description: '  Dinner  ' }), MEMBER_IDS, TODAY);
    expect(result.ok && result.expense.description).toBe('Dinner');
  });

  it('accepts today, exactly 60 characters and exactly ₹10,00,000', () => {
    const result = validateExpenseForm(
      values({ date: TODAY, description: 'x'.repeat(60), amount: '1000000' }),
      MEMBER_IDS,
      TODAY,
    );
    expect(result.ok).toBe(true);
  });
});

describe('description', () => {
  it('is required', () => {
    expect(errorsFor(values({ description: '' })).description).toBe('Description is required');
    expect(errorsFor(values({ description: '   ' })).description).toBe('Description is required');
  });

  it('is at most 60 characters', () => {
    expect(errorsFor(values({ description: 'x'.repeat(61) })).description).toBe(
      'Description must be at most 60 characters',
    );
  });
});

describe('amount', () => {
  it('is required', () => {
    expect(errorsFor(values({ amount: '' })).amount).toBe('Amount is required');
  });

  it('must be more than ₹0, so zero and negatives show the same message', () => {
    expect(errorsFor(values({ amount: '0' })).amount).toBe('Amount must be more than ₹0');
    expect(errorsFor(values({ amount: '-5' })).amount).toBe('Amount must be more than ₹0');
  });

  it('must be at most ₹10,00,000', () => {
    expect(errorsFor(values({ amount: '1000000.01' })).amount).toBe('Amount must be at most ₹10,00,000');
  });

  it('allows at most 2 decimals', () => {
    expect(errorsFor(values({ amount: '1.234' })).amount).toBe('Amount can have at most 2 decimals');
  });

  it('must be a number', () => {
    expect(errorsFor(values({ amount: 'abc' })).amount).toBe('Enter a valid amount');
  });
});

describe('paid by, date and category', () => {
  it('are required', () => {
    const errors = errorsFor(values({ paidBy: '', date: '', category: '' }));
    expect(errors.paidBy).toBe('Select who paid');
    expect(errors.date).toBe('Date is required');
    expect(errors.category).toBe('Category is required');
  });

  it('must be real choices', () => {
    const errors = errorsFor(values({ paidBy: 'zz', category: 'Shopping', date: '2026-02-30' }));
    expect(errors.paidBy).toBe('Select a valid member');
    expect(errors.category).toBe('Select a valid category');
    expect(errors.date).toBe('Enter a valid date');
  });

  it('cannot have a date in the future', () => {
    expect(errorsFor(values({ date: '2026-11-28' })).date).toBe('Date cannot be in the future');
  });
});

describe('showing every error at once', () => {
  it('reports each broken field and no others', () => {
    const errors = errorsFor(
      values({ description: '', amount: '', paidBy: '', date: '', category: '', equalMemberIds: [] }),
    );
    expect(Object.keys(errors).sort()).toEqual(['amount', 'category', 'date', 'description', 'paidBy', 'split']);
  });

  it('reports nothing for fields that are fine', () => {
    const errors = errorsFor(values({ amount: '-1' }));
    expect(Object.keys(errors)).toEqual(['amount']);
  });
});

describe('equal split', () => {
  it('needs at least one member', () => {
    expect(errorsFor(values({ equalMemberIds: [] })).split).toBe('Select at least one member');
  });

  it('keeps member order whatever order the boxes were ticked in', () => {
    const result = validateExpenseForm(values({ equalMemberIds: ['m3', 'm1'] }), MEMBER_IDS, TODAY);
    expect(result.ok && result.expense.split).toEqual({ type: 'equal', memberIds: ['m1', 'm3'] });
  });
});

describe('exact split', () => {
  const exact = (shares: Record<string, string>, amount = '100'): ExpenseFormValues =>
    values({ splitType: 'exact', amount, exactShares: shares });

  it('saves shares in paise and treats a blank as ₹0', () => {
    const result = validateExpenseForm(exact({ m1: '60.50', m2: '39.50', m3: '' }), MEMBER_IDS, TODAY);
    expect(result.ok && result.expense.split).toEqual({ type: 'exact', shares: { m1: 6050, m2: 3950 } });
  });

  it('shows how much is left to assign', () => {
    expect(errorsFor(exact({ m1: '50', m2: '37.5' })).split).toBe('₹12.50 left to assign');
    expect(errorsFor(exact({ m1: '50', m2: '49.99' })).split).toBe('₹0.01 left to assign');
  });

  it('shows how much is over', () => {
    expect(errorsFor(exact({ m1: '60', m2: '50' })).split).toBe('₹10.00 over the amount');
  });

  it('flags each member input that is wrong', () => {
    const errors = errorsFor(exact({ m1: '-1', m2: 'x', m3: '1.234' }));
    expect(errors.shares).toEqual({
      m1: 'Amount must be ₹0 or more',
      m2: 'Enter a valid amount',
      m3: 'Use at most 2 decimals',
    });
  });

  it('does not report a total while the amount itself is invalid', () => {
    const errors = errorsFor(exact({ m1: '50' }, ''));
    expect(errors.amount).toBe('Amount is required');
    expect(errors.split).toBeUndefined();
  });
});

describe('percent split', () => {
  const percent = (shares: Record<string, string>): ExpenseFormValues =>
    values({ splitType: 'percent', percentShares: shares });

  it('saves percentages that add up to 100', () => {
    const result = validateExpenseForm(percent({ m1: '60', m2: '40' }), MEMBER_IDS, TODAY);
    expect(result.ok && result.expense.split).toEqual({ type: 'percent', shares: { m1: 60, m2: 40 } });
  });

  it('adds 33.33 + 33.33 + 33.34 to exactly 100', () => {
    const result = validateExpenseForm(percent({ m1: '33.33', m2: '33.33', m3: '33.34' }), MEMBER_IDS, TODAY);
    expect(result.ok && result.expense.split).toEqual({
      type: 'percent',
      shares: { m1: 33.33, m2: 33.33, m3: 33.34 },
    });
  });

  it('shows how much is left or over', () => {
    expect(errorsFor(percent({ m1: '60', m2: '30' })).split).toBe('10% left to assign');
    expect(errorsFor(percent({ m1: '70', m2: '40' })).split).toBe('10% over 100%');
    expect(errorsFor(percent({})).split).toBe('100% left to assign');
  });

  it('keeps each percentage between 0 and 100 with up to 2 decimals', () => {
    const errors = errorsFor(percent({ m1: '101', m2: '-1', m3: '33.333' }));
    expect(errors.shares).toEqual({
      m1: 'Percentage must be between 0 and 100',
      m2: 'Percentage must be between 0 and 100',
      m3: 'Use at most 2 decimals',
    });
    expect(errorsFor(percent({ m1: 'abc' })).shares).toEqual({ m1: 'Enter a valid percentage' });
  });
});
