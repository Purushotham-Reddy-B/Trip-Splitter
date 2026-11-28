import { MoneyParser } from '../money/MoneyParser';
import type { ParseFailure } from '../money/MoneyParser';
import type { Checked } from './FieldValidator';

/** ₹10,00,000 in paise. */
export const MAX_AMOUNT_PAISE = 100_000_000;
const MAX_AMOUNT_MESSAGE = 'Amount must be at most ₹10,00,000';

/** Validates and parses the expense amount in rupees into integer paise. */
export class AmountValidator {
  private readonly parser: MoneyParser;
  private readonly maxPaise: number;

  constructor(parser: MoneyParser = new MoneyParser(), maxPaise: number = MAX_AMOUNT_PAISE) {
    this.parser = parser;
    this.maxPaise = maxPaise;
  }

  private describeFailure(reason: ParseFailure): string {
    switch (reason) {
      case 'empty':
        return 'Amount is required';
      case 'not_a_number':
        return 'Enter a valid amount';
      case 'too_many_decimals':
        return 'Amount can have at most 2 decimals';
      case 'too_large':
        return MAX_AMOUNT_MESSAGE;
    }
  }

  validate(raw: string): Checked<number> {
    const parsed = this.parser.parseRupeesToPaise(raw);
    if (!parsed.ok) {
      return { ok: false, error: this.describeFailure(parsed.reason) };
    }
    if (parsed.value <= 0) {
      return { ok: false, error: 'Amount must be more than ₹0' };
    }
    if (parsed.value > this.maxPaise) {
      return { ok: false, error: MAX_AMOUNT_MESSAGE };
    }
    return { ok: true, value: parsed.value };
  }
}
