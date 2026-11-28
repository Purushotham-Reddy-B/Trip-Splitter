import { MoneyFormatter } from './money/MoneyFormatter';
import { MoneyParser } from './money/MoneyParser';
import type { ParseFailure, ParseResult } from './money/MoneyParser';

export type { ParseFailure, ParseResult };
export { MoneyFormatter, MoneyParser };

const parser = new MoneyParser();
const formatter = new MoneyFormatter();

export function parseScaledBy100(input: string): ParseResult {
  return parser.parseScaledBy100(input);
}

export function parseRupeesToPaise(input: string): ParseResult {
  return parser.parseRupeesToPaise(input);
}

export function parsePercentToHundredths(input: string): ParseResult {
  return parser.parsePercentToHundredths(input);
}

export function formatRupees(paise: number): string {
  return formatter.formatRupees(paise);
}

export function formatPercent(hundredths: number): string {
  return formatter.formatPercent(hundredths);
}
