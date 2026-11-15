# Vector Academy (vector-academy)

Engineering learning platform (electrical/PV education). TypeScript + Vite.

## Commands
- Install: `npm ci`
- Dev: `npm run dev`
- Lint: `npm run lint` (tsc --noEmit)
- Test: `npm test` (vitest) - 286 tests
- Build: `npm run build` (tsc --noEmit && vite build)
- E2E: `npm run test:e2e` (playwright)

## Notes
- Content pipeline scripts use Python: `npm run brand:assets`, `npm run vector:extract`.
- `VECTOR/*` and `vector-material/` are gitignored (large source binaries).
