import type { Checked } from './FieldValidator';

export const MAX_DESCRIPTION_LENGTH = 60;

/** Validates that an expense description is non-empty and within the character limit. */
export class DescriptionValidator {
  private readonly maxLength: number;

  constructor(maxLength: number = MAX_DESCRIPTION_LENGTH) {
    this.maxLength = maxLength;
  }

  validate(raw: string): Checked<string> {
    const description = raw.trim();
    if (description === '') {
      return { ok: false, error: 'Description is required' };
    }
    if (description.length > this.maxLength) {
      return { ok: false, error: `Description must be at most ${this.maxLength} characters` };
    }
    return { ok: true, value: description };
  }
}
