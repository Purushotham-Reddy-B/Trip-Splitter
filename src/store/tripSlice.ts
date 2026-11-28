import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { SAMPLE_EXPENSES, SAMPLE_MEMBERS } from '../data/sampleData';
import { MemberManager } from '../logic/members/MemberManager';
import { TripNameValidator } from '../logic/trip/TripNameValidator';
import type { Expense, NewExpense } from '../models/expense';
import type { Member } from '../models/member';
import { ExpenseIdGenerator } from './ExpenseIdGenerator';

export interface TripState {
  tripName: string;
  members: Member[];
  expenses: Expense[];
}

const initialState: TripState = {
  tripName: '',
  members: [],
  expenses: [],
};

const idGenerator = new ExpenseIdGenerator();
const memberManager = new MemberManager();
const tripNameValidator = new TripNameValidator();

const tripSlice = createSlice({
  name: 'trip',
  initialState,
  reducers: {
    setTripName(state, action: PayloadAction<string>) {
      if (action.payload === '') {
        state.tripName = '';
        return;
      }
      const check = tripNameValidator.validate(action.payload);
      if (check.ok) {
        state.tripName = check.name;
      }
    },
    addExpense: {
      reducer(state, action: PayloadAction<Expense>) {
        state.expenses.push(action.payload);
      },
      prepare(expense: NewExpense) {
        return {
          payload: {
            ...expense,
            id: idGenerator.nextId(),
          },
        };
      },
    },
    deleteExpense(state, action: PayloadAction<string>) {
      state.expenses = state.expenses.filter((expense) => expense.id !== action.payload);
    },
    clearExpenses(state) {
      state.expenses = [];
    },
    restoreSampleExpenses(state) {
      if (state.tripName === '') {
        state.tripName = 'Goa Trip';
      }
      state.members = [...SAMPLE_MEMBERS];
      state.expenses = [...SAMPLE_EXPENSES];
    },
    addMember: {
      reducer(state, action: PayloadAction<Member>) {
        const check = memberManager.validateNewName(action.payload.name, state.members);
        if (check.ok) {
          state.members.push({ id: action.payload.id, name: check.name });
        }
      },
      prepare(name: string) {
        return {
          payload: {
            id: idGenerator.nextId(),
            name,
          },
        };
      },
    },
    removeMember(state, action: PayloadAction<string>) {
      if (memberManager.canRemove(action.payload, state.expenses)) {
        state.members = state.members.filter((member) => member.id !== action.payload);
      }
    },
  },
});

export const {
  setTripName,
  addExpense,
  deleteExpense,
  clearExpenses,
  restoreSampleExpenses,
  addMember,
  removeMember,
} = tripSlice.actions;
export const tripReducer = tripSlice.reducer;
