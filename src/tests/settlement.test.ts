import { describe, expect, it } from 'vitest';
import { SAMPLE_EXPENSES, SAMPLE_MEMBERS } from '../data/sampleData';
import { BalanceCalculator } from '../logic/balances/BalanceCalculator';
import { SettlementPlanner } from '../logic/balances/SettlementPlanner';

describe('SettlementPlanner', () => {
  const calculator = new BalanceCalculator();
  const planner = new SettlementPlanner();

  it('returns no transfers when everyone is settled up', () => {
    const balances = calculator.compute(SAMPLE_MEMBERS, []);
    expect(planner.plan(SAMPLE_MEMBERS, balances)).toEqual([]);
  });

  it('produces transfers that exactly zero out all sample data balances', () => {
    const balances = calculator.compute(SAMPLE_MEMBERS, SAMPLE_EXPENSES);
    const transfers = planner.plan(SAMPLE_MEMBERS, balances);

    expect(transfers.length).toBeGreaterThan(0);
    expect(transfers.length).toBeLessThanOrEqual(SAMPLE_MEMBERS.length - 1);

    const after = { ...balances };
    for (const transfer of transfers) {
      expect(transfer.amount).toBeGreaterThan(0);
      after[transfer.fromMemberId] = (after[transfer.fromMemberId] ?? 0) + transfer.amount;
      after[transfer.toMemberId] = (after[transfer.toMemberId] ?? 0) - transfer.amount;
    }

    for (const member of SAMPLE_MEMBERS) {
      expect(after[member.id]).toBe(0);
    }
  });
});
