import type { Checked } from './FieldValidator';

/** Validates that the payer field references an existing trip member. */
export class PaidByValidator {
  validate(raw: string, memberIds: readonly string[]): Checked<string> {
    if (raw === '') {
      return { ok: false, error: 'Select who paid' };
    }
    if (!memberIds.includes(raw)) {
      return { ok: false, error: 'Select a valid member' };
    }
    return { ok: true, value: raw };
  }
}
