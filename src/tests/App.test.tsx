import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { SAMPLE_EXPENSES, SAMPLE_MEMBERS } from '../data/sampleData';
import type { StorageLike } from '../logic/storage';
import type { Expense } from '../models/expense';
import type { Member } from '../models/member';
import { createAppStore } from '../store/store';

function createMemoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

function renderApp(
  initialEntries: string[] = ['/'],
  options: { members?: readonly Member[]; expenses?: readonly Expense[] } = {},
) {
  const store = createAppStore({
    storage: createMemoryStorage(),
    ...(options.members !== undefined ? { members: options.members } : {}),
    ...(options.expenses !== undefined ? { expenses: options.expenses } : {}),
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>
        <App />
      </MemoryRouter>
    </Provider>,
  );

  return { store };
}

describe('App navigation and Expenses page', () => {
  it('starts empty by default with no preloaded friends or expenses and provides sample reference below', async () => {
    const user = userEvent.setup();
    const { store } = renderApp(['/']);

    expect(screen.getByText('No friends added yet. Add friends below to start splitting expenses.')).toBeInTheDocument();
    expect(screen.getByText('No expenses recorded yet.')).toBeInTheDocument();
    expect(store.getState().trip.members).toHaveLength(0);
    expect(store.getState().trip.expenses).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Load sample data' }));
    expect(store.getState().trip.members).toHaveLength(SAMPLE_MEMBERS.length);
    expect(store.getState().trip.expenses).toHaveLength(SAMPLE_EXPENSES.length);
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(7);
  });

  it('marks the active route in the navbar', async () => {
    const user = userEvent.setup();
    renderApp(['/']);

    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(within(nav).getByRole('link', { name: 'Expenses' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Add expense' })).not.toHaveAttribute('aria-current', 'page');

    await user.click(within(nav).getByRole('link', { name: 'Add expense' }));
    expect(within(nav).getByRole('link', { name: 'Add expense' })).toHaveAttribute('aria-current', 'page');
  });

  it('shows Page not found for unknown routes with a link back to Expenses', () => {
    renderApp(['/does-not-exist']);

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Expenses' })).toHaveAttribute('href', '/');
  });

  it('lists expenses newest first, filters by category, updates total, and shows empty state', async () => {
    const user = userEvent.setup();
    renderApp(['/'], { members: SAMPLE_MEMBERS, expenses: SAMPLE_EXPENSES });

    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(rows).toHaveLength(7);
    expect(rows[1]).toHaveTextContent('Airport cab');
    expect(rows[6]).toHaveTextContent('Villa booking');

    const ledgerSection = screen.getByRole('region', { name: 'Expense Ledger' });
    expect(within(ledgerSection).getByText('₹42,249.99')).toBeInTheDocument();

    const settleSection = screen.getByRole('region', { name: 'Suggested Settle-Up' });
    expect(within(settleSection).getByText('₹8,112.50')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Category'), 'Food');
    const foodRows = within(screen.getByRole('table')).getAllByRole('row');
    expect(foodRows).toHaveLength(3);
    expect(within(ledgerSection).getByText('₹4,250.00')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Category'), 'Other');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByText('No expenses in Other.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Show all categories' }));
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(7);
  });

  it('deletes an expense only after confirmation and updates balances straight away', async () => {
    const user = userEvent.setup();
    renderApp(['/'], {
      members: SAMPLE_MEMBERS,
      expenses: [
        {
          id: 'e1',
          description: 'Dinner',
          amount: 10000,
          paidBy: 'm1',
          date: '2026-03-12',
          category: 'Food',
          split: { type: 'equal', memberIds: ['m1', 'm2'] },
        },
      ],
    });

    expect(screen.getByText('gets back ₹50.00')).toBeInTheDocument();
    expect(screen.getByText('owes ₹50.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete Dinner' }));
    await user.click(screen.getByRole('button', { name: 'Cancel delete Dinner' }));
    expect(screen.getByText('Dinner')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete Dinner' }));
    await user.click(screen.getByRole('button', { name: 'Confirm delete Dinner' }));

    expect(screen.getByText('No expenses recorded yet.')).toBeInTheDocument();
    expect(screen.getAllByText('settled up')).toHaveLength(SAMPLE_MEMBERS.length);
  });

  it('clears all expenses after confirmation and lets the user add and remove friends dynamically', async () => {
    const user = userEvent.setup();
    renderApp(['/']);

    await user.type(screen.getByLabelText('Friend name'), 'Neha');
    await user.click(screen.getByRole('button', { name: 'Add friend' }));
    expect(screen.getByText('Manage friends (1)')).toBeInTheDocument();
    expect(screen.getByText('settled up')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Neha' }));
    expect(screen.getByText('Manage friends (0)')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Load sample data' }));
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(7);

    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    await user.click(screen.getByRole('button', { name: 'Confirm clear all expenses' }));
    expect(screen.getByText('No expenses recorded yet.')).toBeInTheDocument();
  });

  it('lets the user set and rename the ledger name at the top', async () => {
    const user = userEvent.setup();
    renderApp(['/']);

    expect(screen.getByRole('heading', { name: 'Trip Expenses' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Name ledger' }));
    await user.click(screen.getByRole('button', { name: 'Save name' }));
    expect(screen.getByText('Enter a ledger name')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Ledger name'), 'Manali Trip');
    await user.click(screen.getByRole('button', { name: 'Save name' }));

    expect(screen.getByRole('heading', { name: 'Manali Trip' })).toBeInTheDocument();
    expect(screen.getByText('Manali Trip', { selector: '.brand-trip' })).toBeInTheDocument();
  });
});
