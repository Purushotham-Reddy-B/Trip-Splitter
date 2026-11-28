import type { Member } from '../../models/member';
import type { Balances } from './BalanceCalculator';

export interface SettlementTransfer {
  fromMemberId: string;
  toMemberId: string;
  /** Positive amount in integer paise. */
  amount: number;
}

interface PartyBalance {
  memberId: string;
  amount: number;
}

/**
 * Computes a minimal list of member-to-member transfers that settles all
 * non-zero balances to zero using greedy creditor/debtor matching.
 */
export class SettlementPlanner {
  plan(members: readonly Member[], balances: Balances): SettlementTransfer[] {
    const debtors: PartyBalance[] = [];
    const creditors: PartyBalance[] = [];

    for (const member of members) {
      const balance = balances[member.id] ?? 0;
      if (balance < 0) {
        debtors.push({ memberId: member.id, amount: -balance });
      } else if (balance > 0) {
        creditors.push({ memberId: member.id, amount: balance });
      }
    }

    debtors.sort((a, b) => b.amount - a.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    const transfers: SettlementTransfer[] = [];
    let debtorIndex = 0;
    let creditorIndex = 0;

    while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
      const debtor = debtors[debtorIndex];
      const creditor = creditors[creditorIndex];
      if (!debtor || !creditor) {
        break;
      }

      const settled = Math.min(debtor.amount, creditor.amount);
      if (settled > 0) {
        transfers.push({
          fromMemberId: debtor.memberId,
          toMemberId: creditor.memberId,
          amount: settled,
        });
      }

      debtor.amount -= settled;
      creditor.amount -= settled;

      if (debtor.amount === 0) {
        debtorIndex += 1;
      }
      if (creditor.amount === 0) {
        creditorIndex += 1;
      }
    }

    return transfers;
  }
}
