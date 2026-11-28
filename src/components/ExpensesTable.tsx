import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { CategoryFilter } from '../logic/expenses/ExpenseCategoryFilter';
import { MoneyFormatter } from '../logic/money/MoneyFormatter';
import { SplitStrategyFactory } from '../logic/split/SplitStrategyFactory';
import type { Expense } from '../models/expense';

interface ExpensesTableProps {
  expenses: readonly Expense[];
  totalExpensesCount: number;
  categoryFilter: CategoryFilter;
  memberNamesById: ReadonlyMap<string, string>;
  onDelete: (expenseId: string) => void;
  onResetFilter: () => void;
  onRestoreSample: () => void;
}

const moneyFormatter = new MoneyFormatter();
const splitFactory = new SplitStrategyFactory();

export function ExpensesTable({
  expenses,
  totalExpensesCount,
  categoryFilter,
  memberNamesById,
  onDelete,
  onResetFilter,
  onRestoreSample,
}: ExpensesTableProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  if (totalExpensesCount === 0) {
    return (
      <div className="empty-state">
        <p>No expenses recorded yet.</p>
        <div className="empty-state-actions">
          <Link className="btn btn-primary" to="/expenses/new">
            Add expense
          </Link>
          <button type="button" className="btn" onClick={onRestoreSample}>
            Load sample data
          </button>
        </div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="empty-state">
        <p>No expenses in {categoryFilter}.</p>
        <button type="button" className="btn" onClick={onResetFilter}>
          Show all categories
        </button>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="expenses-table">
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Description</th>
            <th scope="col">Category</th>
            <th scope="col">Paid by</th>
            <th scope="col" className="col-amount">
              Amount
            </th>
            <th scope="col">Split</th>
            <th scope="col" className="col-actions">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => {
            const payerName = memberNamesById.get(expense.paidBy) ?? expense.paidBy;
            const isConfirming = confirmingId === expense.id;
            return (
              <tr key={expense.id}>
                <td className="col-date">{expense.date}</td>
                <td className="col-description">{expense.description}</td>
                <td>
                  <span className={`category-badge category-badge--${expense.category.toLowerCase()}`}>
                    {expense.category}
                  </span>
                </td>
                <td>
                  <span className="payer-chip">
                    <span className="payer-dot" aria-hidden="true">
                      {payerName.slice(0, 1).toUpperCase()}
                    </span>
                    <span>{payerName}</span>
                  </span>
                </td>
                <td className="col-amount">{moneyFormatter.formatRupees(expense.amount)}</td>
                <td className="col-split">{splitFactory.create(expense.split).describe()}</td>
                <td className="col-actions">
                  <div className="row-actions">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          aria-label={`Confirm delete ${expense.description}`}
                          onClick={() => {
                            setConfirmingId(null);
                            onDelete(expense.id);
                          }}
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          aria-label={`Cancel delete ${expense.description}`}
                          onClick={() => setConfirmingId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-outline"
                        aria-label={`Delete ${expense.description}`}
                        onClick={() => setConfirmingId(expense.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
