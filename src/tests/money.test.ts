import { describe, expect, it } from 'vitest';
import { formatPercent, formatRupees, parsePercentToHundredths, parseRupeesToPaise } from '../logic/money';

describe('parseRupeesToPaise', () => {
  it('converts rupees to paise', () => {
    expect(parseRupeesToPaise('1250.50')).toEqual({ ok: true, value: 125050 });
    expect(parseRupeesToPaise('100')).toEqual({ ok: true, value: 10000 });
    expect(parseRupeesToPaise('0.05')).toEqual({ ok: true, value: 5 });
  });

  it('pads a single decimal digit ("1.5" is ₹1.50, not ₹1.05)', () => {
    expect(parseRupeesToPaise('1.5')).toEqual({ ok: true, value: 150 });
  });

  it('accepts commas, spaces around the number, ".5" and "5."', () => {
    expect(parseRupeesToPaise('1,00,000')).toEqual({ ok: true, value: 10000000 });
    expect(parseRupeesToPaise('  12 ')).toEqual({ ok: true, value: 1200 });
    expect(parseRupeesToPaise('.5')).toEqual({ ok: true, value: 50 });
    expect(parseRupeesToPaise('5.')).toEqual({ ok: true, value: 500 });
  });

  it('parses negatives so validation can reject them with a clear message', () => {
    expect(parseRupeesToPaise('-5')).toEqual({ ok: true, value: -500 });
  });

  it('returns 0, not -0, for "-0"', () => {
    expect(parseRupeesToPaise('-0')).toEqual({ ok: true, value: 0 });
  });

  it('rejects empty input', () => {
    expect(parseRupeesToPaise('')).toEqual({ ok: false, reason: 'empty' });
    expect(parseRupeesToPaise('   ')).toEqual({ ok: false, reason: 'empty' });
  });

  it('rejects text that is not a number', () => {
    for (const text of ['abc', '-', '.', '-.', '1e3', '1 000', '12abc', '1.2.3']) {
      expect(parseRupeesToPaise(text)).toEqual({ ok: false, reason: 'not_a_number' });
    }
  });

  it('rejects more than 2 decimals', () => {
    expect(parseRupeesToPaise('1.234')).toEqual({ ok: false, reason: 'too_many_decimals' });
  });

  it('rejects numbers too big to hold exactly', () => {
    expect(parseRupeesToPaise('99999999999999999999')).toEqual({ ok: false, reason: 'too_large' });
  });
});

describe('parsePercentToHundredths', () => {
  it('keeps two decimals exactly', () => {
    expect(parsePercentToHundredths('33.33')).toEqual({ ok: true, value: 3333 });
    expect(parsePercentToHundredths('100')).toEqual({ ok: true, value: 10000 });
    expect(parsePercentToHundredths('0.1')).toEqual({ ok: true, value: 10 });
  });

  it('rejects more than 2 decimals', () => {
    expect(parsePercentToHundredths('33.333')).toEqual({ ok: false, reason: 'too_many_decimals' });
  });
});

describe('formatRupees', () => {
  it('always shows two decimals', () => {
    expect(formatRupees(0)).toBe('₹0.00');
    expect(formatRupees(5)).toBe('₹0.05');
    expect(formatRupees(100)).toBe('₹1.00');
    expect(formatRupees(125050)).toBe('₹1,250.50');
  });

  it('groups digits the Indian way', () => {
    expect(formatRupees(10000000)).toBe('₹1,00,000.00');
    expect(formatRupees(100000000)).toBe('₹10,00,000.00');
    expect(formatRupees(123456789)).toBe('₹12,34,567.89');
    expect(formatRupees(99999)).toBe('₹999.99');
  });

  it('puts the minus sign before the ₹', () => {
    expect(formatRupees(-125050)).toBe('-₹1,250.50');
  });
});

describe('formatPercent', () => {
  it('drops trailing zeros', () => {
    expect(formatPercent(3333)).toBe('33.33');
    expect(formatPercent(10000)).toBe('100');
    expect(formatPercent(500)).toBe('5');
    expect(formatPercent(50)).toBe('0.5');
  });
});
