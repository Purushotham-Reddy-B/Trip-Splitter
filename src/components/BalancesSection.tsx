import { BalanceCalculator } from '../logic/balances/BalanceCalculator';
import { BalanceDescriber } from '../logic/balances/BalanceDescriber';
import type { Expense } from '../models/expense';
import type { Member } from '../models/member';
import { MembersManager } from './MembersManager';

interface BalancesSectionProps {
  members: readonly Member[];
  expenses: readonly Expense[];
  onAddMember: (name: string) => void;
  onRemoveMember: (memberId: string) => void;
}

const balanceCalculator = new BalanceCalculator();
const balanceDescriber = new BalanceDescriber();

function balanceToneClass(balance: number): string {
  if (balance > 0) {
    return 'balance-card balance-card--positive';
  }
  if (balance < 0) {
    return 'balance-card balance-card--negative';
  }
  return 'balance-card balance-card--settled';
}

export function BalancesSection({
  members,
  expenses,
  onAddMember,
  onRemoveMember,
}: BalancesSectionProps) {
  const balances = balanceCalculator.compute(members, expenses);
  const maxAbsolute = Math.max(
    1,
    ...members.map((member) => Math.abs(balances[member.id] ?? 0)),
  );

  return (
    <section className="section" aria-labelledby="balances-heading">
      <div className="section-header-row">
        <h2 id="balances-heading" className="section-title">
          Member Balances
        </h2>
        <span className="section-kicker">
          {members.length} {members.length === 1 ? 'friend' : 'friends'}
        </span>
      </div>

      {members.length === 0 ? (
        <p className="settlement-empty">
          No friends added yet. Add friends below to start splitting expenses.
        </p>
      ) : (
        <ul className="balances-grid">
          {members.map((member) => {
            const balance = balances[member.id] ?? 0;
            const barWidth =
              balance === 0 ? 0 : Math.max(8, Math.round((Math.abs(balance) / maxAbsolute) * 100));
            const initial = member.name.slice(0, 1).toUpperCase();

            return (
              <li key={member.id} className={balanceToneClass(balance)}>
                <div className="balance-card-top">
                  <span className="member-avatar" aria-hidden="true">
                    {initial}
                  </span>
                  <span className="balance-name">{member.name}</span>
                </div>
                <span className="balance-status">{balanceDescriber.describe(balance)}</span>
                <div className="balance-meter" aria-hidden="true">
                  <div className="balance-meter-fill" style={{ width: `${barWidth}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <MembersManager
        members={members}
        expenses={expenses}
        defaultOpen={members.length === 0}
        onAddMember={onAddMember}
        onRemoveMember={onRemoveMember}
      />
    </section>
  );
}
