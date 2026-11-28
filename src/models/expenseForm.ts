import type { SplitType } from './split';

/** Raw text as typed into the Add expense form. Nothing here is parsed yet. */
export interface ExpenseFormValues {
  description: string;
  amount: string;
  paidBy: string;
  date: string;
  category: string;
  splitType: SplitType;
  /** Members ticked for an equal split. */
  equalMemberIds: string[];
  /** Rupees typed per member id (exact split). A blank input counts as ₹0. */
  exactShares: Record<string, string>;
  /** Percentage typed per member id (percent split). A blank input counts as 0%. */
  percentShares: Record<string, string>;
}

/** One message per field that breaks a rule. A missing key means no error. */
export interface FormErrors {
  description?: string;
  amount?: string;
  paidBy?: string;
  date?: string;
  category?: string;
  /** Problem with the split as a whole, e.g. "₹12.50 left to assign". */
  split?: string;
  /** Problems with one member's input in the split, keyed by member id. */
  shares?: Record<string, string>;
}
