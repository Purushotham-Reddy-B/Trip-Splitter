import type { ExpenseFormValues } from '../models/expenseForm';
import { MAX_AMOUNT_PAISE } from './validation/AmountValidator';
import { MAX_DESCRIPTION_LENGTH } from './validation/DescriptionValidator';
import { ExpenseFormValidator } from './validation/ExpenseFormValidator';
import type { ValidationResult } from './validation/ExpenseFormValidator';

export type { ValidationResult };
export { ExpenseFormValidator, MAX_AMOUNT_PAISE, MAX_DESCRIPTION_LENGTH };

const formValidator = new ExpenseFormValidator();

export function validateExpenseForm(
  values: ExpenseFormValues,
  memberIds: readonly string[],
  today: string,
): ValidationResult {
  return formValidator.validate(values, memberIds, today);
}
