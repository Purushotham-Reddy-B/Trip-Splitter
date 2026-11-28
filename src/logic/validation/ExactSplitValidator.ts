import { MoneyFormatter } from '../money/MoneyFormatter';
import { MoneyParser } from '../money/MoneyParser';
import { describeShareFailure } from './FieldValidator';
import type { SplitChecked } from './FieldValidator';

/** Validates exact rupee shares per member and confirms they equal the total amount. */
export class ExactSplitValidator {
  private readonly parser: MoneyParser;
  private readonly formatter: MoneyFormatter;

  constructor(parser: MoneyParser = new MoneyParser(), formatter: MoneyFormatter = new MoneyFormatter()) {
    this.parser = parser;
    this.formatter = formatter;
  }

  validate(
    typed: Record<string, string>,
    memberIds: readonly string[],
    amount: number | undefined,
  ): SplitChecked {
    const shares: Record<string, number> = {};
    const shareErrors: Record<string, string> = {};
    let total = 0;

    for (const id of memberIds) {
      const text = (typed[id] ?? '').trim();
      if (text === '') {
        continue;
      }
      const parsed = this.parser.parseRupeesToPaise(text);
      if (!parsed.ok) {
        shareErrors[id] = describeShareFailure(parsed.reason, 'Enter a valid amount', 'Amount is too large');
      } else if (parsed.value < 0) {
        shareErrors[id] = 'Amount must be ₹0 or more';
      } else {
        total += parsed.value;
        if (parsed.value > 0) {
          shares[id] = parsed.value;
        }
      }
    }

    if (Object.keys(shareErrors).length > 0) {
      return { ok: false, errors: { shares: shareErrors } };
    }
    if (amount !== undefined && total !== amount) {
      const difference = amount - total;
      const message =
        difference > 0
          ? `${this.formatter.formatRupees(difference)} left to assign`
          : `${this.formatter.formatRupees(-difference)} over the amount`;
      return { ok: false, errors: { split: message } };
    }
    return { ok: true, value: { type: 'exact', shares } };
  }
}
