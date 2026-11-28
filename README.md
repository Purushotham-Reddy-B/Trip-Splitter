# Trip Splitter

A small React, Redux Toolkit, and strict TypeScript app to track shared trip expenses, split costs, and see who owes whom.

---

## 1. How to Run

```bash
npm install
npm run dev
```

Available scripts:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local Vite dev server |
| `npm run typecheck` | Run strict TypeScript checks |
| `npm run lint` | Run ESLint (`typescript-eslint`) |
| `npm test` | Run Vitest & React Testing Library tests |
| `npm run build` | Typecheck and create the production build |

**Status:** All required features and checks are complete.

---

## 2. Three Decisions & Why

1. **Integer paise & leftover-paisa rule**
   - All money values are stored as integer paise (`₹1 = 100 paise`) to avoid floating-point errors.
   - When splitting equally or by percentage, each person first gets the rounded-down share, and `LeftoverPaisaDistributor` gives the remaining paise one each in member/split order (so `₹100` split by `3` is `₹33.34 + ₹33.33 + ₹33.33`, and balances always sum to `₹0.00`).

2. **Where `localStorage` is read and written**
   - `TripNameRepository`, `MemberRepository`, and `ExpenseRepository` read and validate saved data when `createAppStore` initializes, and write via `store.subscribe` whenever `tripName`, `members`, or `expenses` change.
   - This keeps Redux reducers pure and lets tests inject an in-memory storage fake.

3. **State split & OOP logic modules**
   - Shared trip state (`tripName`, `members`, `expenses`) lives in Redux Toolkit (`src/store/tripSlice.ts`).
   - Transient UI state (form draft inputs/errors in `ExpenseFormDraft`, category filter, and delete/clear confirmations) stays local to components.
   - Pure OOP classes (`MoneyParser`, `SplitStrategyFactory`, `BalanceCalculator`, `SettlementPlanner`, `ExpenseFormValidator`) keep business rules separate from React components.

---

## 3. What I Would Improve With Another Day

- Allow editing an existing expense and renaming trip friends.
- Add a one-click **Mark settled** button next to each `SettlementPlanner` suggestion.
- Add Playwright end-to-end tests for mobile (`360 px`) and keyboard-only flows.

---

## 4. How I Used AI Tools

I used an AI coding assistant to help organize the OOP logic classes, build the Redux store, React Router pages, custom CSS, and React Testing Library tests. I reviewed the generated code and verified every change using `typecheck`, `lint`, `test`, and `build`.
