# Trip Splitter

A lightweight React + Redux Toolkit app (strict TypeScript) for tracking shared trip expenses, splitting costs, and settling balances.

## Quick Start
```bash
npm install
npm run dev
```

## Scripts
| Script | Description |
|---|---|
| `npm run dev` | Starts Vite dev server |
| `npm run typecheck` | Strict TypeScript checks |
| `npm run lint` | ESLint linting |
| `npm test` | Vitest & RTL tests |
| `npm run build` | Production build |

## Workflow Diagram
```
User opens app -> Set trip name -> Add friends -> Add expenses -> View balances & settlement suggestions
```

State persists in `localStorage`. No backend required.

## Updating Remote
1. Ensure remote is set (`git remote -v`).
2. Commit changes:
   ```bash
   git add README.md
   git commit -m "Replace README with brief version and diagram"
   ```
3. Push (force if needed):
   ```bash
   git push -f origin main
   ```
