import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SplitFieldset } from '../components/SplitFieldset';
import { IsoDateHelper } from '../logic/dates/IsoDateHelper';
import { ExpenseFormDraft } from '../logic/form/ExpenseFormDraft';
import { ExpenseFormValidator } from '../logic/validation/ExpenseFormValidator';
import { CATEGORIES } from '../models/expense';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addExpense } from '../store/tripSlice';

const dateHelper = new IsoDateHelper();
const formValidator = new ExpenseFormValidator();

export function AddExpensePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const members = useAppSelector((state) => state.trip.members);

  const [draft, setDraft] = useState<ExpenseFormDraft>(() =>
    ExpenseFormDraft.createInitial(
      members.map((member) => member.id),
      dateHelper,
    ),
  );

  const { values, errors } = draft;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const memberIds = members.map((member) => member.id);
    const result = formValidator.validate(values, memberIds, dateHelper.toIsoDate(new Date()));
    if (!result.ok) {
      setDraft((prev) => prev.withErrors(result.errors));
      return;
    }

    dispatch(addExpense(result.expense));
    void navigate('/', {
      state: { notice: `Expense "${result.expense.description}" was added.` },
    });
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">New Entry</p>
          <h1 className="page-title">Add expense</h1>
        </div>
      </div>

      <section className="section">
        {members.length === 0 ? (
          <div className="empty-state">
            <p>Add at least one friend before recording an expense.</p>
            <Link className="btn btn-primary" to="/">
              Go to Expenses to add friends
            </Link>
          </div>
        ) : (
          <form className="expense-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="expense-description" className="field-label">
              Description
            </label>
            <input
              id="expense-description"
              name="description"
              type="text"
              className="input"
              placeholder="e.g. Beach shack dinner"
              value={values.description}
              aria-invalid={errors.description !== undefined}
              aria-describedby={errors.description !== undefined ? 'expense-description-error' : undefined}
              onChange={(event) => setDraft((prev) => prev.updateField('description', event.target.value))}
            />
            {errors.description !== undefined && (
              <p id="expense-description-error" className="field-error" role="alert">
                {errors.description}
              </p>
            )}
          </div>

          <div className="form-grid form-grid--two">
            <div className="field">
              <label htmlFor="expense-amount" className="field-label">
                Amount (₹)
              </label>
              <input
                id="expense-amount"
                name="amount"
                type="text"
                inputMode="decimal"
                className="input"
                placeholder="e.g. 1250.50"
                value={values.amount}
                aria-invalid={errors.amount !== undefined}
                aria-describedby={errors.amount !== undefined ? 'expense-amount-error' : undefined}
                onChange={(event) => setDraft((prev) => prev.updateField('amount', event.target.value))}
              />
              {errors.amount !== undefined && (
                <p id="expense-amount-error" className="field-error" role="alert">
                  {errors.amount}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="expense-date" className="field-label">
                Date
              </label>
              <input
                id="expense-date"
                name="date"
                type="date"
                className="input"
                value={values.date}
                aria-invalid={errors.date !== undefined}
                aria-describedby={errors.date !== undefined ? 'expense-date-error' : undefined}
                onChange={(event) => setDraft((prev) => prev.updateField('date', event.target.value))}
              />
              {errors.date !== undefined && (
                <p id="expense-date-error" className="field-error" role="alert">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          <div className="form-grid form-grid--two">
            <div className="field">
              <label htmlFor="expense-paid-by" className="field-label">
                Paid by
              </label>
              <select
                id="expense-paid-by"
                name="paidBy"
                className="select"
                value={values.paidBy}
                aria-invalid={errors.paidBy !== undefined}
                aria-describedby={errors.paidBy !== undefined ? 'expense-paid-by-error' : undefined}
                onChange={(event) => setDraft((prev) => prev.updateField('paidBy', event.target.value))}
              >
                <option value="">Select member</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
              {errors.paidBy !== undefined && (
                <p id="expense-paid-by-error" className="field-error" role="alert">
                  {errors.paidBy}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="expense-category" className="field-label">
                Category
              </label>
              <select
                id="expense-category"
                name="category"
                className="select"
                value={values.category}
                aria-invalid={errors.category !== undefined}
                aria-describedby={errors.category !== undefined ? 'expense-category-error' : undefined}
                onChange={(event) => setDraft((prev) => prev.updateField('category', event.target.value))}
              >
                <option value="">Select category</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category !== undefined && (
                <p id="expense-category-error" className="field-error" role="alert">
                  {errors.category}
                </p>
              )}
            </div>
          </div>

          <SplitFieldset
            members={members}
            values={values}
            errors={errors}
            onSplitTypeChange={(splitType) => setDraft((prev) => prev.changeSplitType(splitType))}
            onToggleEqualMember={(memberId) => setDraft((prev) => prev.toggleEqualMember(memberId))}
            onSelectAllEqual={() =>
              setDraft((prev) => prev.setEqualMembers(members.map((member) => member.id)))
            }
            onClearEqual={() => setDraft((prev) => prev.setEqualMembers([]))}
            onShareChange={(kind, memberId, text) => setDraft((prev) => prev.updateShare(kind, memberId, text))}
          />

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Save
            </button>
            <Link className="btn" to="/">
              Cancel
            </Link>
          </div>
        </form>
        )}
      </section>
    </div>
  );
}
