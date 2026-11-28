import { IsoDateHelper } from '../dates/IsoDateHelper';
import type { Checked } from './FieldValidator';

/** Validates that an expense date is a real calendar date not in the future. */
export class DateValidator {
  private readonly dateHelper: IsoDateHelper;

  constructor(dateHelper: IsoDateHelper = new IsoDateHelper()) {
    this.dateHelper = dateHelper;
  }

  validate(raw: string, today: string): Checked<string> {
    if (raw === '') {
      return { ok: false, error: 'Date is required' };
    }
    if (!this.dateHelper.isValidIsoDate(raw)) {
      return { ok: false, error: 'Enter a valid date' };
    }
    if (raw > today) {
      return { ok: false, error: 'Date cannot be in the future' };
    }
    return { ok: true, value: raw };
  }
}
