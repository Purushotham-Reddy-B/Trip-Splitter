import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BalancesSection } from '../components/BalancesSection';
import { ExpensesTable } from '../components/ExpensesTable';
import { SettlementSection } from '../components/SettlementSection';
import { SAMPLE_EXPENSES, SAMPLE_MEMBERS } from '../data/sampleData';
import { ExpenseCategoryFilter } from '../logic/expenses/ExpenseCategoryFilter';
import type { CategoryFilter } from '../logic/expenses/ExpenseCategoryFilter';
import { ExpenseSorter } from '../logic/expenses/ExpenseSorter';
import { ExpenseTotalCalculator } from '../logic/expenses/ExpenseTotalCalculator';
import { MoneyFormatter } from '../logic/money/MoneyFormatter';
import { RouteNoticeReader } from '../logic/navigation/RouteNoticeReader';
import { SplitStrategyFactory } from '../logic/split/SplitStrategyFactory';
import { TripNameValidator } from '../logic/trip/TripNameValidator';
import { CATEGORIES } from '../models/expense';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  addMember,
  clearExpenses,
  deleteExpense,
  removeMember,
  restoreSampleExpenses,
  setTripName,
} from '../store/tripSlice';

const noticeReader = new RouteNoticeReader();
const categoryFilterHelper = new ExpenseCategoryFilter();
const expenseSorter = new ExpenseSorter();
const totalCalculator = new ExpenseTotalCalculator();
const moneyFormatter = new MoneyFormatter();
const splitFactory = new SplitStrategyFactory();
const tripNameValidator = new TripNameValidator();

export function ExpensesPage() {
  const dispatch = useAppDispatch();
  const tripName = useAppSelector((state) => state.trip.tripName);
  const members = useAppSelector((state) => state.trip.members);
  const expenses = useAppSelector((state) => state.trip.expenses);
  const location = useLocation();

  const initialNotice = noticeReader.read(location.state);
  const [dismissedNotice, setDismissedNotice] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [confirmingClearAll, setConfirmingClearAll] = useState(false);
  const [editingLedgerName, setEditingLedgerName] = useState(false);
  const [ledgerNameInput, setLedgerNameInput] = useState('');
  const [ledgerNameError, setLedgerNameError] = useState<string | null>(null);

  const notice = dismissedNotice ? null : initialNotice;

  const memberNamesById = useMemo(
    () => new Map(members.map((member) => [member.id, member.name])),
    [members],
  );

  const sampleNamesById = useMemo(
    () => new Map(SAMPLE_MEMBERS.map((member) => [member.id, member.name])),
    [],
  );

  const visibleExpenses = useMemo(
    () => expenseSorter.sortNewestFirst(categoryFilterHelper.filter(expenses, categoryFilter)),
    [expenses, categoryFilter],
  );

  const shownTotal = useMemo(() => totalCalculator.totalOf(visibleExpenses), [visibleExpenses]);
  const tripTotal = useMemo(() => totalCalculator.totalOf(expenses), [expenses]);

  function openLedgerRename(): void {
    setLedgerNameInput(tripName);
    setLedgerNameError(null);
    setEditingLedgerName(true);
  }

  function handleSaveLedgerName(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const check = tripNameValidator.validate(ledgerNameInput);
    if (!check.ok) {
      setLedgerNameError(check.error);
      return;
    }
    dispatch(setTripName(check.name));
    setEditingLedgerName(false);
    setLedgerNameError(null);
  }

  return (
    <div>
      <div className="page-header">
        <div className="ledger-title-block">
          <p className="page-eyebrow">Shared Group Ledger</p>
          <div className="ledger-title-row">
            <h1 className="page-title">{tripName !== '' ? tripName : 'Trip Expenses'}</h1>
            {!editingLedgerName && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={openLedgerRename}
              >
                {tripName === '' ? 'Name ledger' : 'Rename'}
              </button>
            )}
          </div>
          {editingLedgerName && (
            <form className="ledger-name-form" onSubmit={handleSaveLedgerName} noValidate>
              <label htmlFor="ledger-name-input" className="field-label">
                Ledger name
              </label>
              <div className="ledger-name-controls">
                <input
                  id="ledger-name-input"
                  type="text"
                  className="input"
                  placeholder="e.g. Manali Trip"
                  value={ledgerNameInput}
                  aria-invalid={ledgerNameError !== null}
                  aria-describedby={ledgerNameError !== null ? 'ledger-name-error' : undefined}
                  onChange={(event) => {
                    setLedgerNameInput(event.target.value);
                    if (ledgerNameError !== null) {
                      setLedgerNameError(null);
                    }
                  }}
                />
                <button type="submit" className="btn btn-sm btn-primary">
                  Save name
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setEditingLedgerName(false);
                    setLedgerNameError(null);
                  }}
                >
                  Cancel
                </button>
              </div>
              {ledgerNameError !== null && (
                <p id="ledger-name-error" className="field-error" role="alert">
                  {ledgerNameError}
                </p>
              )}
            </form>
          )}
        </div>
        <Link className="btn btn-primary" to="/expenses/new">
          Add expense
        </Link>
      </div>

      {notice !== null && (
        <div className="notice-banner" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setDismissedNotice(true)}
            aria-label="Dismiss message"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="trip-stats" aria-label="Trip overview">
        <div className="trip-stat">
          <span className="trip-stat-label">Total Trip Spend</span>
          <strong className="trip-stat-value">{moneyFormatter.formatRupees(tripTotal)}</strong>
        </div>
        <div className="trip-stat">
          <span className="trip-stat-label">Recorded Bills</span>
          <strong className="trip-stat-value">{expenses.length}</strong>
        </div>
        <div className="trip-stat">
          <span className="trip-stat-label">Trip Crew</span>
          <strong className="trip-stat-value">
            {members.length} {members.length === 1 ? 'friend' : 'friends'}
          </strong>
        </div>
      </div>

      <div className="overview-grid">
        <BalancesSection
          members={members}
          expenses={expenses}
          onAddMember={(name) => dispatch(addMember(name))}
          onRemoveMember={(memberId) => dispatch(removeMember(memberId))}
        />
        <SettlementSection
          members={members}
          expenses={expenses}
          memberNamesById={memberNamesById}
        />
      </div>

      <section className="section" aria-labelledby="expenses-heading">
        <div className="section-header-row">
          <h2 id="expenses-heading" className="section-title">
            Expense Ledger
          </h2>
          <div className="ledger-header-actions">
            {expenses.length > 0 &&
              (confirmingClearAll ? (
                <>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    aria-label="Confirm clear all expenses"
                    onClick={() => {
                      setConfirmingClearAll(false);
                      setCategoryFilter('All');
                      dispatch(clearExpenses());
                    }}
                  >
                    Confirm clear
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    aria-label="Cancel clear all expenses"
                    onClick={() => setConfirmingClearAll(false)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-sm btn-danger-outline"
                  onClick={() => setConfirmingClearAll(true)}
                >
                  Clear all
                </button>
              ))}
          </div>
        </div>

        <div className="toolbar">
          <div className="filter-group">
            <label htmlFor="category-filter" className="field-label">
              Category
            </label>
            <select
              id="category-filter"
              className="select"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(categoryFilterHelper.parse(event.target.value))}
            >
              <option value="All">All categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="summary-total">
            Total shown ({visibleExpenses.length}{' '}
            {visibleExpenses.length === 1 ? 'expense' : 'expenses'}):{' '}
            <strong>{moneyFormatter.formatRupees(shownTotal)}</strong>
          </div>
        </div>

        <ExpensesTable
          expenses={visibleExpenses}
          totalExpensesCount={expenses.length}
          categoryFilter={categoryFilter}
          memberNamesById={memberNamesById}
          onDelete={(expenseId) => dispatch(deleteExpense(expenseId))}
          onResetFilter={() => setCategoryFilter('All')}
          onRestoreSample={() => {
            setCategoryFilter('All');
            dispatch(restoreSampleExpenses());
          }}
        />
      </section>

      <details className="section sample-reference">
        <summary className="sample-reference-summary">
          <span>
            Sample Trip Reference ({SAMPLE_MEMBERS.length} friends, {SAMPLE_EXPENSES.length} example bills)
          </span>
          <span className="section-kicker">Click to view</span>
        </summary>
        <div className="sample-reference-body">
          <p className="sample-reference-note">
            Reference friends ({SAMPLE_MEMBERS.map((member) => member.name).join(', ')}) and bills from the
            assignment PDF. Click below if you want to load this example trip.
          </p>
          <ul className="sample-reference-list">
            {SAMPLE_EXPENSES.map((item) => (
              <li key={item.id} className="sample-reference-item">
                <span>
                  <strong>{item.description}</strong> · {item.category} · paid by{' '}
                  {sampleNamesById.get(item.paidBy) ?? item.paidBy} ({splitFactory.create(item.split).describe()})
                </span>
                <span className="sample-reference-amount">{moneyFormatter.formatRupees(item.amount)}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setConfirmingClearAll(false);
              setCategoryFilter('All');
              dispatch(restoreSampleExpenses());
            }}
          >
            Load sample reference data
          </button>
        </div>
      </details>
    </div>
  );
}
