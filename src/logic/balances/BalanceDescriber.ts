import { MoneyFormatter } from '../money/MoneyFormatter';

/** Formats a member's net balance as "gets back ₹X", "owes ₹X", or "settled up". */
export class BalanceDescriber {
  private readonly formatter: MoneyFormatter;

  constructor(formatter: MoneyFormatter = new MoneyFormatter()) {
    this.formatter = formatter;
  }

  describe(balance: number): string {
    if (balance > 0) {
      return `gets back ${this.formatter.formatRupees(balance)}`;
    }
    if (balance < 0) {
      return `owes ${this.formatter.formatRupees(-balance)}`;
    }
    return 'settled up';
  }
}
