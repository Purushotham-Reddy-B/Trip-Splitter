import { configureStore } from '@reduxjs/toolkit';
import { ExpenseRepository } from '../logic/storage/ExpenseRepository';
import type { StorageLike } from '../logic/storage/ExpenseRepository';
import { MemberRepository } from '../logic/storage/MemberRepository';
import { TripNameRepository } from '../logic/storage/TripNameRepository';
import type { Expense } from '../models/expense';
import type { Member } from '../models/member';
import { BrowserStorageProvider } from './BrowserStorageProvider';
import { tripReducer } from './tripSlice';

export interface CreateAppStoreOptions {
  storage?: StorageLike;
  tripName?: string;
  members?: readonly Member[];
  expenses?: readonly Expense[];
}

export function createAppStore(options: CreateAppStoreOptions = {}) {
  const expenseRepository = options.storage ? new ExpenseRepository(options.storage) : undefined;
  const memberRepository = options.storage ? new MemberRepository(options.storage) : undefined;
  const tripNameRepository = options.storage ? new TripNameRepository(options.storage) : undefined;

  const tripName =
    options.tripName !== undefined
      ? options.tripName
      : tripNameRepository
        ? tripNameRepository.load('')
        : '';

  const members = options.members
    ? [...options.members]
    : memberRepository
      ? memberRepository.load([])
      : [];

  const expenses = options.expenses
    ? [...options.expenses]
    : expenseRepository
      ? expenseRepository.load([])
      : [];

  const appStore = configureStore({
    reducer: {
      trip: tripReducer,
    },
    preloadedState: {
      trip: {
        tripName,
        members,
        expenses,
      },
    },
  });

  if (expenseRepository || memberRepository || tripNameRepository) {
    let previousExpenses = appStore.getState().trip.expenses;
    let previousMembers = appStore.getState().trip.members;
    let previousTripName = appStore.getState().trip.tripName;
    appStore.subscribe(() => {
      const state = appStore.getState().trip;
      if (expenseRepository && state.expenses !== previousExpenses) {
        previousExpenses = state.expenses;
        expenseRepository.save(state.expenses);
      }
      if (memberRepository && state.members !== previousMembers) {
        previousMembers = state.members;
        memberRepository.save(state.members);
      }
      if (tripNameRepository && state.tripName !== previousTripName) {
        previousTripName = state.tripName;
        tripNameRepository.save(state.tripName);
      }
    });
  }

  return appStore;
}

export const store = createAppStore({
  storage: new BrowserStorageProvider().getStorage(),
});

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
