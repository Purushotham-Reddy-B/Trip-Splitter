import type { ExpenseFormValues } from '../../models/expenseForm';
import { MoneyFormatter } from '../money/MoneyFormatter';
import { MoneyParser } from '../money/MoneyParser';
import { EqualSplitStrategy } from './EqualSplitStrategy';

export interface SplitPreview {
  tone: 'neutral' | 'ready' | 'warning';
  text: string;
}

/** Computes a live, non-blocking assignment summary while editing the split section. */
export class SplitPreviewer {
  private readonly parser: MoneyParser;
  private readonly formatter: MoneyFormatter;

  constructor(parser: MoneyParser = new MoneyParser(), formatter: MoneyFormatter = new MoneyFormatter()) {
    this.parser = parser;
    this.formatter = formatter;
  }

  preview(values: ExpenseFormValues, memberIds: readonly string[]): SplitPreview {
    switch (values.splitType) {
      case 'equal':
        return this.previewEqual(values, memberIds);
      case 'exact':
        return this.previewExact(values, memberIds);
      case 'percent':
        return this.previewPercent(values, memberIds);
    }
  }

  private previewEqual(values: ExpenseFormValues, memberIds: readonly string[]): SplitPreview {
    const selected = memberIds.filter((id) => values.equalMemberIds.includes(id));
    if (selected.length === 0) {
      return { tone: 'warning', text: 'Select at least 1 person to split with' };
    }
    const parsedAmount = this.parser.parseRupeesToPaise(values.amount);
    if (!parsedAmount.ok || parsedAmount.value <= 0) {
      return {
        tone: 'neutral',
        text: `Split equally between ${selected.length} ${selected.length === 1 ? 'person' : 'people'}`,
      };
    }

    const shares = new EqualSplitStrategy({ type: 'equal', memberIds: selected }).computeShares(
      parsedAmount.value,
    );
    const firstShare = shares[selected[0] ?? ''] ?? 0;
    const hasRemainder = parsedAmount.value % selected.length !== 0;
    return {
      tone: 'ready',
      text: hasRemainder
        ? `~${this.formatter.formatRupees(firstShare)} / person (extra paisa goes in member order)`
        : `${this.formatter.formatRupees(firstShare)} / person`,
    };
  }

  private previewExact(values: ExpenseFormValues, memberIds: readonly string[]): SplitPreview {
    let assigned = 0;
    for (const id of memberIds) {
      const parsed = this.parser.parseRupeesToPaise(values.exactShares[id] ?? '');
      if (parsed.ok && parsed.value > 0) {
        assigned += parsed.value;
      }
    }

    const parsedAmount = this.parser.parseRupeesToPaise(values.amount);
    if (!parsedAmount.ok || parsedAmount.value <= 0) {
      return { tone: 'neutral', text: `Assigned so far: ${this.formatter.formatRupees(assigned)}` };
    }

    const diff = parsedAmount.value - assigned;
    if (diff === 0) {
      return { tone: 'ready', text: 'Exact shares match the total amount' };
    }
    return {
      tone: 'warning',
      text:
        diff > 0
          ? `${this.formatter.formatRupees(diff)} remaining`
          : `${this.formatter.formatRupees(-diff)} over total`,
    };
  }

  private previewPercent(values: ExpenseFormValues, memberIds: readonly string[]): SplitPreview {
    let assigned = 0;
    for (const id of memberIds) {
      const parsed = this.parser.parsePercentToHundredths(values.percentShares[id] ?? '');
      if (parsed.ok && parsed.value > 0) {
        assigned += parsed.value;
      }
    }

    const diff = 10000 - assigned;
    if (diff === 0) {
      return { tone: 'ready', text: '100% assigned' };
    }
    return {
      tone: 'warning',
      text:
        diff > 0
          ? `${this.formatter.formatPercent(diff)}% remaining of 100%`
          : `${this.formatter.formatPercent(-diff)}% over 100%`,
    };
  }
}
