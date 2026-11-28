/** Generates unique identifiers for newly added expenses. */
export class ExpenseIdGenerator {
  nextId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
}
