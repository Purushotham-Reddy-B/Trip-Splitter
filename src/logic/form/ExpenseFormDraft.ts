import type { ExpenseFormValues, FormErrors } from '../../models/expenseForm';
import type { SplitType } from '../../models/split';
import { IsoDateHelper } from '../dates/IsoDateHelper';

/** Encapsulates form values, validation errors, and immutable state transitions. */
export class ExpenseFormDraft {
  readonly values: ExpenseFormValues;
  readonly errors: FormErrors;

  constructor(values: ExpenseFormValues, errors: FormErrors = {}) {
    this.values = values;
    this.errors = errors;
  }

  static createInitial(memberIds: readonly string[], dateHelper: IsoDateHelper = new IsoDateHelper()): ExpenseFormDraft {
    return new ExpenseFormDraft({
      description: '',
      amount: '',
      paidBy: '',
      date: dateHelper.toIsoDate(new Date()),
      category: '',
      splitType: 'equal',
      equalMemberIds: [...memberIds],
      exactShares: {},
      percentShares: {},
    });
  }

  withErrors(errors: FormErrors): ExpenseFormDraft {
    return new ExpenseFormDraft(this.values, errors);
  }

  updateField(
    field: 'description' | 'amount' | 'paidBy' | 'date' | 'category',
    value: string,
  ): ExpenseFormDraft {
    const nextValues: ExpenseFormValues = { ...this.values, [field]: value };
    const baseDraft = new ExpenseFormDraft(nextValues, this.errors).clearFieldError(field);
    return field === 'amount' ? baseDraft.clearSplitErrors() : baseDraft;
  }

  changeSplitType(splitType: SplitType): ExpenseFormDraft {
    return new ExpenseFormDraft({ ...this.values, splitType }, this.errors).clearSplitErrors();
  }

  toggleEqualMember(memberId: string): ExpenseFormDraft {
    const exists = this.values.equalMemberIds.includes(memberId);
    const equalMemberIds = exists
      ? this.values.equalMemberIds.filter((id) => id !== memberId)
      : [...this.values.equalMemberIds, memberId];
    return new ExpenseFormDraft({ ...this.values, equalMemberIds }, this.errors).clearSplitErrors();
  }

  setEqualMembers(memberIds: readonly string[]): ExpenseFormDraft {
    return new ExpenseFormDraft({ ...this.values, equalMemberIds: [...memberIds] }, this.errors).clearSplitErrors();
  }

  updateShare(kind: 'exactShares' | 'percentShares', memberId: string, text: string): ExpenseFormDraft {
    const nextValues: ExpenseFormValues = {
      ...this.values,
      [kind]: {
        ...this.values[kind],
        [memberId]: text,
      },
    };
    return new ExpenseFormDraft(nextValues, this.errors).clearSplitErrors(memberId);
  }

  private clearFieldError(field: keyof Omit<FormErrors, 'shares'>): ExpenseFormDraft {
    if (this.errors[field] === undefined) {
      return this;
    }
    const nextErrors = { ...this.errors };
    delete nextErrors[field];
    return new ExpenseFormDraft(this.values, nextErrors);
  }

  private clearSplitErrors(memberId?: string): ExpenseFormDraft {
    if (this.errors.split === undefined && this.errors.shares === undefined) {
      return this;
    }
    const nextErrors: FormErrors = { ...this.errors };
    delete nextErrors.split;
    if (memberId !== undefined && this.errors.shares !== undefined) {
      const nextShares = { ...this.errors.shares };
      delete nextShares[memberId];
      if (Object.keys(nextShares).length === 0) {
        delete nextErrors.shares;
      } else {
        nextErrors.shares = nextShares;
      }
    } else {
      delete nextErrors.shares;
    }
    return new ExpenseFormDraft(this.values, nextErrors);
  }
}
