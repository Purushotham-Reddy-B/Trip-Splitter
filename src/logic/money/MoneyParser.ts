export type ParseFailure = 'empty' | 'not_a_number' | 'too_many_decimals' | 'too_large';

export type ParseResult = { ok: true; value: number } | { ok: false; reason: ParseFailure };

// Optional minus, digits, optional dot and digits. "5", "5.", ".5" and "-5.25" match.
const DECIMAL_PATTERN = /^(-?)(\d*)(?:\.(\d*))?$/;

/** Parses decimal rupee and percentage strings into exact integer hundredths/paise. */
export class MoneyParser {
  parseScaledBy100(input: string): ParseResult {
    const text = input.trim().replace(/,/g, '');
    if (text === '') {
      return { ok: false, reason: 'empty' };
    }

    const match = DECIMAL_PATTERN.exec(text);
    if (match === null) {
      return { ok: false, reason: 'not_a_number' };
    }

    const isNegative = match[1] === '-';
    const whole = match[2] ?? '';
    const fraction = match[3] ?? '';
    if (whole === '' && fraction === '') {
      return { ok: false, reason: 'not_a_number' };
    }
    if (fraction.length > 2) {
      return { ok: false, reason: 'too_many_decimals' };
    }

    const scaled = Number(whole === '' ? '0' : whole) * 100 + Number(fraction.padEnd(2, '0'));
    if (!Number.isSafeInteger(scaled)) {
      return { ok: false, reason: 'too_large' };
    }
    if (scaled === 0) {
      return { ok: true, value: 0 };
    }
    return { ok: true, value: isNegative ? -scaled : scaled };
  }

  parseRupeesToPaise(input: string): ParseResult {
    return this.parseScaledBy100(input);
  }

  parsePercentToHundredths(input: string): ParseResult {
    return this.parseScaledBy100(input);
  }
}
