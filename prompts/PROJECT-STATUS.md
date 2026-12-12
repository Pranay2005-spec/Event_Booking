# Project Status — Event Ticket Booking System

> **Read this first in every session.** Last updated: 2026-12-12 (session 03).

---

## Where we are (one glance)

| Area | Status | Evidence |
|------|--------|----------|
| PostgreSQL + Prisma (dev + test DBs) | ✅ Done | migrations applied, seed loaded |
| Backend API (auth, events, bookings, admin) | ✅ Done | audited against PDF; 34/34 tests passing |
| Backend typecheck + build | ✅ Passing | `npm run typecheck`, `npm run build` |
| Backend coverage | ✅ 89.56% stmts / 89.49% lines | `npm run test:coverage` |
| Frontend (React + TS + Tailwind + Axios) | ✅ Built | `npm run build` passes, dist generated |
| Frontend visual redesign (Dribbble art style) | ✅ Done | new theme tokens, doodles, side rail |
| Admin control (private routes) | ✅ Done | `AdminRoute` guard + `authorize(ROLE.ADMIN)` |
| End-to-end smoke test | 🟡 Partial | flows exercised in-browser via headless Chrome |
| Root README / API docs | ⬜ Not done | no `README.md` at repo root |
| Final assessment review | ⬜ Not done | check against PDF requirements |

**Current state:** feature-complete, redesigned and compiling. Remaining work is verification + documentation + polish.

---

## What is done

### Backend
- Prisma models: `User`, `Event`, `Booking`; enums `Role`, `BookingStatus`.
- Indexes for discovery/lookups; DB-level checks on seats, price, quantity, date order.
- Deterministic seed: admin, demo user, nine events across five cities.
- JWT auth (register/login/me), bcrypt hashing, role authorization, Zod validation,
  centralized errors, rate limiting, CORS, Helmet.
- Events: list, search/filter (including city), details, admin create/update/delete, add seats.
- Bookings: create with atomic seat reservation, list mine, cancel with seat restore,
  admin list of all bookings.
- Seats/price/date constraints plus an indexed `Event.city` used by the public city picker.
- Tests: auth, events, bookings, app — 34 passing; coverage ~91% statements.

### Frontend
- Vite + React 19 + TypeScript + Tailwind 4; Axios client with auth token interceptor
  and 401 auto-logout; `/api` proxied to `localhost:5000`.
- Visual language: warm-yellow hero, off-white canvas, lime/mint accents, chunky
  Manrope headings, Caveat accents, hard "sticker" shadows, inline-SVG doodles
  (`Doodles.tsx`) and a repeating crowd silhouette.
- Navigation: transparent/blended `TopBar` (brand + login/sign-up, or avatar +
  sign-out) and a round `SideRail` on the left with a 72px gutter holding Home,
  All events, My bookings and Admin; the rail turns into a floating round dock
  below `lg`.
- Pages: Home (doodle hero + search pill with city picker + auto-playing
  BookMyShow-style "Top events" poster rail + Trending events + Events near you),
  Events (search + all category circles + full grid), Login, Register,
  My Bookings, Admin dashboard, NotFound.
- Components: Layout/TopBar/SideRail/Footer, EventCarousel, PosterEventCard,
  BookingModal, EventFormModal, AddSeatsModal, ProtectedRoute + AdminRoute, Modal,
  Spinner, CategoryArtwork, EventCard, SearchFilters, Toast system.
- Public event browsing and city switching need no login; booking prompts sign-in.
- Auth context persists user/token in localStorage.

### Process
- Session-wise prompt logs in `prompts/sessions/`.
- `AGENTS.md` instructs every future session to read status, log prompts, update docs.

---

## Still left to do

- [ ] Run the full app (backend + frontend) and smoke-test the real flow:
      register → login → browse/search → book → view bookings → cancel →
      admin login → create/edit event → add seats → delete.
- [ ] Write root `README.md`: prerequisites, env vars, DB setup, commands,
      test accounts, API endpoint table, screenshots/notes.
- [ ] Verify `backend/.env.example` matches what a fresh clone needs.
- [ ] Cross-check features/routes against the assessment PDF
      (`prompts/Event Ticket Booking System Incubyte Assessment.pdf`).
- [ ] Final cleanup: remove dead code, confirm no secrets committed,
      re-run backend tests + frontend build.

---

## Next-up sheet (do in this order)

| # | Task | Why | Done when |
|---|------|-----|-----------|
| 1 | Start backend and frontend, smoke-test the full user + admin flow | Prove the integrated app actually works | All flows exercised with no console/network errors |
| 2 | Write root `README.md` | Assessment deliverable; how to run + API reference | A new dev can set up and run from the README alone |
| 3 | Review assessment PDF against implemented features | Ensure nothing required is missing | Checklist of PDF requirements all ✅ or gaps fixed |
| 4 | Polish + final verification | Submission quality | Tests green, build green, docs current |

---

## Test accounts (from seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@eventhub.dev` | `Admin@123` |
| User | `user@eventhub.dev` | `User@123` |

---

## Session log

| Session | Date | Focus | File |
|---------|------|-------|------|
| 01 | 2026-12-11 | Setup → backend complete → frontend build | `sessions/2026-12-11-session-01.md` |
| 02 | 2026-12-11 | Status recap + tracking system → Dribbble-style redesign → side-rail navigation | `sessions/2026-12-11-session-02.md` |
| 03 | 2026-12-12 | Focused home (search + city picker + poster carousel + trending/near-you rails), new `/events` browse page, city field, simplified side rail | `sessions/2026-12-12-session-03.md` |
