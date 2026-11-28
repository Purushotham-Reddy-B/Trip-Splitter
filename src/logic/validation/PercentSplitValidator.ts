import { MoneyFormatter } from '../money/MoneyFormatter';
import { MoneyParser } from '../money/MoneyParser';
import { describeShareFailure } from './FieldValidator';
import type { SplitChecked } from './FieldValidator';

/** 100% in hundredths of a percent. */
const FULL_PERCENT = 10000;

/** Validates per-member percentages (0–100, up to 2 decimals) summing to exactly 100%. */
export class PercentSplitValidator {
  private readonly parser: MoneyParser;
  private readonly formatter: MoneyFormatter;

  constructor(parser: MoneyParser = new MoneyParser(), formatter: MoneyFormatter = new MoneyFormatter()) {
    this.parser = parser;
    this.formatter = formatter;
  }

  validate(typed: Record<string, string>, memberIds: readonly string[]): SplitChecked {
    const shares: Record<string, number> = {};
    const shareErrors: Record<string, string> = {};
    let total = 0;

    for (const id of memberIds) {
      const text = (typed[id] ?? '').trim();
      if (text === '') {
        continue;
      }
      const parsed = this.parser.parsePercentToHundredths(text);
      if (!parsed.ok) {
        shareErrors[id] = describeShareFailure(
          parsed.reason,
          'Enter a valid percentage',
          'Percentage must be between 0 and 100',
        );
      } else if (parsed.value < 0 || parsed.value > FULL_PERCENT) {
        shareErrors[id] = 'Percentage must be between 0 and 100';
      } else {
        total += parsed.value;
        if (parsed.value > 0) {
          shares[id] = parsed.value / 100;
        }
      }
    }

    if (Object.keys(shareErrors).length > 0) {
      return { ok: false, errors: { shares: shareErrors } };
    }
    if (total !== FULL_PERCENT) {
      const difference = FULL_PERCENT - total;
      const message =
        difference > 0
          ? `${this.formatter.formatPercent(difference)}% left to assign`
          : `${this.formatter.formatPercent(-difference)}% over 100%`;
      return { ok: false, errors: { split: message } };
    }
    return { ok: true, value: { type: 'percent', shares } };
  }
}
