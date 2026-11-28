import type { Expense } from '../../models/expense';
import type { Member } from '../../models/member';

export type MemberNameCheck = { ok: true; name: string } | { ok: false; error: string };

const MAX_MEMBER_NAME_LENGTH = 30;

/** Validates new member names and checks whether an existing member can be safely removed. */
export class MemberManager {
  validateNewName(rawName: string, existingMembers: readonly Member[]): MemberNameCheck {
    const trimmed = rawName.trim();
    if (trimmed === '') {
      return { ok: false, error: 'Enter a friend name' };
    }
    if (trimmed.length > MAX_MEMBER_NAME_LENGTH) {
      return { ok: false, error: `Name must be at most ${MAX_MEMBER_NAME_LENGTH} characters` };
    }
    const lower = trimmed.toLowerCase();
    const duplicate = existingMembers.some((member) => member.name.trim().toLowerCase() === lower);
    if (duplicate) {
      return { ok: false, error: `${trimmed} is already in the trip` };
    }
    return { ok: true, name: trimmed };
  }

  isReferencedInExpenses(memberId: string, expenses: readonly Expense[]): boolean {
    return expenses.some((expense) => {
      if (expense.paidBy === memberId) {
        return true;
      }
      switch (expense.split.type) {
        case 'equal':
          return expense.split.memberIds.includes(memberId);
        case 'exact':
        case 'percent':
          return Object.prototype.hasOwnProperty.call(expense.split.shares, memberId);
      }
    });
  }

  canRemove(memberId: string, expenses: readonly Expense[]): boolean {
    return !this.isReferencedInExpenses(memberId, expenses);
  }
}
