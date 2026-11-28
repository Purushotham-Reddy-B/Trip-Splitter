import type { FormErrors } from '../../models/expenseForm';
import type { Split } from '../../models/split';
import type { ParseFailure } from '../money/MoneyParser';

export type Checked<T> = { ok: true; value: T } | { ok: false; error: string };

export type SplitErrors = Pick<FormErrors, 'split' | 'shares'>;

export type SplitChecked = { ok: true; value: Split } | { ok: false; errors: SplitErrors };

/** Formats common share parsing errors shared by exact and percent split validators. */
export function describeShareFailure(reason: ParseFailure, notANumber: string, tooLarge: string): string {
  switch (reason) {
    case 'too_many_decimals':
      return 'Use at most 2 decimals';
    case 'too_large':
      return tooLarge;
    case 'empty':
    case 'not_a_number':
      return notANumber;
  }
}
