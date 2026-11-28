import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { EXPENSES_STORAGE_KEY } from '../logic/storage';
import type { StorageLike } from '../logic/storage';
import type { Expense } from '../models/expense';
import type { Member } from '../models/member';
import { createAppStore } from '../store/store';

const TEST_MEMBERS: Member[] = [
  { id: 'm1', name: 'Aarav' },
  { id: 'm2', name: 'Diya' },
  { id: 'm3', name: 'Kabir' },
];

function createMemoryStorage(): { storage: StorageLike; data: Map<string, string> } {
  const data = new Map<string, string>();
  const storage: StorageLike = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
  return { storage, data };
}

function renderApp(initialEntries: string[] = ['/expenses/new'], initialExpenses: Expense[] = []) {
  const { storage, data } = createMemoryStorage();
  const store = createAppStore({
    storage,
    members: TEST_MEMBERS,
    expenses: initialExpenses,
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>
        <App />
      </MemoryRouter>
    </Provider>,
  );

  return { store, data };
}

describe('AddExpensePage form', () => {
  it('shows errors next to every invalid field and does not save', async () => {
    const user = userEvent.setup();
    const { store } = renderApp(['/expenses/new']);

    await user.click(screen.getByLabelText('Aarav'));
    await user.click(screen.getByLabelText('Diya'));
    await user.click(screen.getByLabelText('Kabir'));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Description is required')).toBeInTheDocument();
    expect(screen.getByText('Amount is required')).toBeInTheDocument();
    expect(screen.getByText('Select who paid')).toBeInTheDocument();
    expect(screen.getByText('Category is required')).toBeInTheDocument();
    expect(screen.getByText('Select at least one member')).toBeInTheDocument();
    expect(store.getState().trip.expenses).toHaveLength(0);
  });

  it('shows exact amount rule errors including negative amount and remaining amount', async () => {
    const user = userEvent.setup();
    renderApp(['/expenses/new']);

    await user.type(screen.getByLabelText('Description'), 'Ferry');
    await user.type(screen.getByLabelText('Amount (₹)'), '-10');
    await user.selectOptions(screen.getByLabelText('Paid by'), 'm1');
    await user.selectOptions(screen.getByLabelText('Category'), 'Travel');
    await user.click(screen.getByRole('radio', { name: 'Exact amounts' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Amount must be more than ₹0')).toBeInTheDocument();

    const amountInput = screen.getByLabelText('Amount (₹)');
    await user.clear(amountInput);
    await user.type(amountInput, '100');
    await user.type(screen.getByLabelText('Aarav (₹)'), '50');
    await user.type(screen.getByLabelText('Diya (₹)'), '37.50');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('₹12.50 left to assign')).toBeInTheDocument();
  });

  it('shows percentage validation errors when shares do not total 100%', async () => {
    const user = userEvent.setup();
    renderApp(['/expenses/new']);

    await user.type(screen.getByLabelText('Description'), 'Cab');
    await user.type(screen.getByLabelText('Amount (₹)'), '500');
    await user.selectOptions(screen.getByLabelText('Paid by'), 'm1');
    await user.selectOptions(screen.getByLabelText('Category'), 'Travel');
    await user.click(screen.getByRole('radio', { name: 'Percentages' }));
    await user.type(screen.getByLabelText('Aarav (%)'), '60');
    await user.type(screen.getByLabelText('Diya (%)'), '30');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('10% left to assign')).toBeInTheDocument();
  });

  it('saves a valid equal-split expense, redirects to Expenses with a message, and persists to storage', async () => {
    const user = userEvent.setup();
    const { store, data } = renderApp(['/expenses/new']);

    await user.type(screen.getByLabelText('Description'), 'Sea food lunch');
    await user.type(screen.getByLabelText('Amount (₹)'), '100');
    await user.selectOptions(screen.getByLabelText('Paid by'), 'm1');
    await user.selectOptions(screen.getByLabelText('Category'), 'Food');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Expense "Sea food lunch" was added.');
    expect(screen.getByRole('heading', { name: 'Trip Expenses' })).toBeInTheDocument();

    const table = screen.getByRole('table');
    expect(within(table).getByText('Sea food lunch')).toBeInTheDocument();
    expect(within(table).getByText('Equally, 3 people')).toBeInTheDocument();
    expect(within(table).getByText('₹100.00')).toBeInTheDocument();

    expect(screen.getByText('gets back ₹66.66')).toBeInTheDocument();
    expect(screen.getAllByText('owes ₹33.33')).toHaveLength(2);

    expect(store.getState().trip.expenses).toHaveLength(1);
    expect(data.get(EXPENSES_STORAGE_KEY)).toContain('Sea food lunch');
  });

  it('returns to Expenses on Cancel without saving', async () => {
    const user = userEvent.setup();
    const { store } = renderApp(['/expenses/new']);

    await user.type(screen.getByLabelText('Description'), 'Should not save');
    await user.click(screen.getByRole('link', { name: 'Cancel' }));

    expect(screen.getByRole('heading', { name: 'Trip Expenses' })).toBeInTheDocument();
    expect(store.getState().trip.expenses).toHaveLength(0);
  });

  it('shows live split preview and supports Clear all / Select all for equal split', async () => {
    const user = userEvent.setup();
    renderApp(['/expenses/new']);

    await user.type(screen.getByLabelText('Amount (₹)'), '300');
    expect(screen.getByText('₹100.00 / person')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(screen.getByText('Select at least 1 person to split with')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Select all' }));
    expect(screen.getByText('₹100.00 / person')).toBeInTheDocument();
  });
});
