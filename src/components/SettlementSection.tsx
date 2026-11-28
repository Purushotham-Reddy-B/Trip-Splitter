import { useMemo } from 'react';
import { BalanceCalculator } from '../logic/balances/BalanceCalculator';
import { SettlementPlanner } from '../logic/balances/SettlementPlanner';
import { MoneyFormatter } from '../logic/money/MoneyFormatter';
import type { Expense } from '../models/expense';
import type { Member } from '../models/member';

interface SettlementSectionProps {
  members: readonly Member[];
  expenses: readonly Expense[];
  memberNamesById: ReadonlyMap<string, string>;
}

const balanceCalculator = new BalanceCalculator();
const settlementPlanner = new SettlementPlanner();
const moneyFormatter = new MoneyFormatter();

export function SettlementSection({ members, expenses, memberNamesById }: SettlementSectionProps) {
  const transfers = useMemo(() => {
    const balances = balanceCalculator.compute(members, expenses);
    return settlementPlanner.plan(members, balances);
  }, [members, expenses]);

  return (
    <section className="section settlement-section" aria-labelledby="settlements-heading">
      <div className="section-header-row">
        <h2 id="settlements-heading" className="section-title">
          Suggested Settle-Up
        </h2>
        <span className="section-kicker">
          {transfers.length === 0
            ? 'All square'
            : `${transfers.length} ${transfers.length === 1 ? 'transfer' : 'transfers'}`}
        </span>
      </div>

      {transfers.length === 0 ? (
        <p className="settlement-empty">Nobody owes anything right now.</p>
      ) : (
        <ol className="settlement-list">
          {transfers.map((transfer) => {
            const fromName = memberNamesById.get(transfer.fromMemberId) ?? transfer.fromMemberId;
            const toName = memberNamesById.get(transfer.toMemberId) ?? transfer.toMemberId;
            return (
              <li
                key={`${transfer.fromMemberId}->${transfer.toMemberId}`}
                className="settlement-item"
              >
                <span className="settlement-route">
                  <strong>{fromName}</strong>
                  <span className="settlement-arrow" aria-hidden="true">
                    →
                  </span>
                  <strong>{toName}</strong>
                </span>
                <span className="settlement-amount">
                  {moneyFormatter.formatRupees(transfer.amount)}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
