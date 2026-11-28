import type { Category } from '../../models/expense';
import { TypeGuards } from '../guards/TypeGuards';
import type { Checked } from './FieldValidator';

/** Validates that a non-empty valid expense category was selected. */
export class CategoryValidator {
  private readonly guards: TypeGuards;

  constructor(guards: TypeGuards = new TypeGuards()) {
    this.guards = guards;
  }

  validate(raw: string): Checked<Category> {
    if (raw === '') {
      return { ok: false, error: 'Category is required' };
    }
    if (!this.guards.isCategory(raw)) {
      return { ok: false, error: 'Select a valid category' };
    }
    return { ok: true, value: raw };
  }
}
