import { isExpenseList, isMemberList } from '../logic/guards';
import type { Expense } from '../models/expense';
import type { Member } from '../models/member';
import raw from './sample-data.json';

// The JSON import has loose types (e.g. `type: string`), so check it once here.
const members: unknown = raw.members;
const expenses: unknown = raw.expenses;

if (!isMemberList(members) || !isExpenseList(expenses)) {
  throw new Error('sample-data.json does not match the Member and Expense types');
}

export const SAMPLE_MEMBERS: Member[] = members;
export const SAMPLE_EXPENSES: Expense[] = expenses;
