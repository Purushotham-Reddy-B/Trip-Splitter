export type Shares = Record<string, number>;

/**
 * Distributes unassigned leftover paise one per member in split order
 * so splits never lose or invent a single paisa.
 */
export class LeftoverPaisaDistributor {
  distribute(ids: readonly string[], roundedDown: readonly number[], total: number): Shares {
    const assigned = roundedDown.reduce((sum, part) => sum + part, 0);
    const leftover = total - assigned;
    const shares: Shares = {};
    ids.forEach((id, index) => {
      shares[id] = (roundedDown[index] ?? 0) + (index < leftover ? 1 : 0);
    });
    return shares;
  }
}
