import type { SplitChecked } from './FieldValidator';

/** Validates an equal split and preserves canonical member ordering. */
export class EqualSplitValidator {
  validate(selectedIds: readonly string[], memberIds: readonly string[]): SplitChecked {
    const selected = memberIds.filter((id) => selectedIds.includes(id));
    if (selected.length === 0) {
      return { ok: false, errors: { split: 'Select at least one member' } };
    }
    return { ok: true, value: { type: 'equal', memberIds: selected } };
  }
}
