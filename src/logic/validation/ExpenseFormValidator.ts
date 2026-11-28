import type { NewExpense } from '../../models/expense';
import type { ExpenseFormValues, FormErrors } from '../../models/expenseForm';
import { AmountValidator } from './AmountValidator';
import { CategoryValidator } from './CategoryValidator';
import { DateValidator } from './DateValidator';
import { DescriptionValidator } from './DescriptionValidator';
import { EqualSplitValidator } from './EqualSplitValidator';
import { ExactSplitValidator } from './ExactSplitValidator';
import type { SplitChecked } from './FieldValidator';
import { PaidByValidator } from './PaidByValidator';
import { PercentSplitValidator } from './PercentSplitValidator';

export type ValidationResult = { ok: true; expense: NewExpense } | { ok: false; errors: FormErrors };

/** Orchestrates all field and split validators for the Add expense form. */
export class ExpenseFormValidator {
  private readonly descriptionValidator = new DescriptionValidator();
  private readonly amountValidator = new AmountValidator();
  private readonly paidByValidator = new PaidByValidator();
  private readonly dateValidator = new DateValidator();
  private readonly categoryValidator = new CategoryValidator();
  private readonly equalSplitValidator = new EqualSplitValidator();
  private readonly exactSplitValidator = new ExactSplitValidator();
  private readonly percentSplitValidator = new PercentSplitValidator();

  private validateSplit(
    values: ExpenseFormValues,
    memberIds: readonly string[],
    amount: number | undefined,
  ): SplitChecked {
    switch (values.splitType) {
      case 'equal':
        return this.equalSplitValidator.validate(values.equalMemberIds, memberIds);
      case 'exact':
        return this.exactSplitValidator.validate(values.exactShares, memberIds, amount);
      case 'percent':
        return this.percentSplitValidator.validate(values.percentShares, memberIds);
    }
  }

  validate(values: ExpenseFormValues, memberIds: readonly string[], today: string): ValidationResult {
    const description = this.descriptionValidator.validate(values.description);
    const amount = this.amountValidator.validate(values.amount);
    const paidBy = this.paidByValidator.validate(values.paidBy, memberIds);
    const date = this.dateValidator.validate(values.date, today);
    const category = this.categoryValidator.validate(values.category);
    const split = this.validateSplit(values, memberIds, amount.ok ? amount.value : undefined);

    if (description.ok && amount.ok && paidBy.ok && date.ok && category.ok && split.ok) {
      return {
        ok: true,
        expense: {
          description: description.value,
          amount: amount.value,
          paidBy: paidBy.value,
          date: date.value,
          category: category.value,
          split: split.value,
        },
      };
    }

    const errors: FormErrors = {};
    if (!description.ok) errors.description = description.error;
    if (!amount.ok) errors.amount = amount.error;
    if (!paidBy.ok) errors.paidBy = paidBy.error;
    if (!date.ok) errors.date = date.error;
    if (!category.ok) errors.category = category.error;
    if (!split.ok) Object.assign(errors, split.errors);
    return { ok: false, errors };
  }
}
