# Test Report — Event Ticket Booking System

**Date:** 2026-12-13
**Runner:** Vitest 5.1.2 + Supertest 7.3.2
**Database:** PostgreSQL (`event_ticket_booking_test`)

---

## Summary

| Metric | Result |
|--------|--------|
| Test files | **4 passed** |
| Tests | **41 passed / 41** (0 failed, 0 skipped) |
| Statements | **90.70%** (322 / 355) |
| Branches | **68.92%** (122 / 177) |
| Functions | **96.34%** (79 / 82) |
| Lines | **90.59%** (318 / 351) |
| TypeScript (`tsc --noEmit`) | **Passing** |
| Frontend build (`tsc --noEmit && vite build`) | **Passing** |

Coverage thresholds configured in `backend/vitest.config.mts` (75% statements/functions/lines,
65% branches) are all met.

---

## How to reproduce

```bash
cd backend
npm test
npm run test:coverage
npm run typecheck

cd ../frontend
npm run build
```

Tests use an isolated database configured in `backend/.env.test`. `vitest.config.mts` loads it
automatically and runs a global setup that applies migrations before the suite.

---

## Test files

| File | Area |
|------|------|
| `backend/tests/auth.test.ts` | Registration, login, token handling, validation, duplicate email |
| `backend/tests/events.test.ts` | Listing, search/filtering, admin CRUD, add seats, authorization, poster upload/remove |
| `backend/tests/bookings.test.ts` | Booking, seat decrement, ordering, cancellation, seat restore, ownership rules, admin self-booking |
| `backend/tests/app.test.ts` | App wiring, error handling, 404s, security headers |

---

## Coverage detail

```
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |    90.7 |    68.92 |   96.34 |   90.59 |
 src/config        |   78.57 |       60 |      50 |   78.57 |
  database.ts      |     100 |    66.66 |     100 |     100 | 11-14
  env.ts           |      70 |       50 |      50 |      70 | 21-24
 src/controllers   |     100 |       80 |     100 |     100 |
  ...controller.ts |     100 |       75 |     100 |     100 | 59
  event.schema.ts  |     100 |     87.5 |     100 |     100 | 80
  response.ts      |     100 |    66.66 |     100 |     100 | 19
 src/middleware    |   81.44 |    49.15 |   95.65 |   80.64 |
  auth.ts          |   85.18 |       75 |     100 |   85.18 | 36,46,64-65
  errorHandler.ts  |    62.5 |     30.3 |      90 |   61.29 | 43,79-111
  upload.ts        |   93.54 |    71.42 |     100 |    93.1 | 53-60
 src/models        |     100 |    94.11 |     100 |     100 |
  serializers.ts   |     100 |       50 |     100 |     100 | 22
 src/services      |   89.18 |    77.63 |   94.11 |   89.18 |
  ...ng.service.ts |   93.75 |    88.88 |     100 |   93.75 | 15,82
  event.service.ts |   84.74 |    70.83 |    87.5 |   84.74 | ...88,102-105,132
  token.service.ts |    87.5 |       75 |     100 |     87.5 | 21
-------------------|---------|----------|---------|---------|-------------------
```

---

## Coverage gaps and why they are acceptable

- `errorHandler.ts` / `env.ts` — defensive branches for unexpected startup and production error
  formatting that integration tests cannot easily reach.
- `auth.ts` — a few guard branches for malformed tokens.
- `event.service.ts` — rare upload-cleanup paths.

These are resilience paths, not core user flows; every/relevant happy and error path for the
assessment's business rules is covered.
