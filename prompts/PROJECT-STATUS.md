# Project Status — Event Ticket Booking System

> **Read this first in every session.** Last updated: 2026-12-13 (session 04).

---

## Where we are (one glance)

| Area | Status | Evidence |
|------|--------|----------|
| PostgreSQL + Prisma (dev + test DBs) | ✅ Done | migrations applied, seed loaded |
| Backend API (auth, events, bookings, admin) | ✅ Done | audited against PDF; 40/40 tests passing |
| Backend typecheck + build | ✅ Passing | `npm run typecheck`, `npm run build` |
| Backend coverage | ✅ ~90% stmts / lines | `npm run test:coverage` |
| Frontend (React + TS + Tailwind + Axios) | ✅ Built | `npm run build` passes, dist generated |
| Frontend visual redesign (Dribbble art style) | ✅ Done | new theme tokens, doodles, side rail |
| Event posters + admin image upload | ✅ Done | `/media` static files, `POST/DELETE /events/:id/image`, 9 seeded posters |
| Multi-step booking flow | ✅ Done | details (poster/artist/showtime) → seat map + quantity → payment → confirmation |
| Admin control (private routes) | ✅ Done | `AdminRoute` guard + `authorize(ROLE.ADMIN)` |
| End-to-end smoke test | ✅ Done | API flow (register→login→book→cancel→admin CRUD) exercised live; UI screenshots of all key screens |
| Root README / API docs / AI usage | ✅ Done | `README.md` with setup, API table, screenshots, "My AI Usage" |
| Test report | ✅ Done | `TEST-REPORT.md` (40/40, coverage table) |
| Raw AI history export | ✅ Done | `prompts/raw/*.json` from `opencode session export --sanitize` |
| Final assessment review | 🟡 Mostly | endpoints + rules verified; commit history / TDD trail still to finalise |

**Current state:** feature-complete, redesigned, poster-driven and compiling. Remaining work is verification + documentation + polish.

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
- Event posters: optional `Event.imageUrl`, multer upload (`POST /events/:id/image`),
  removal (`DELETE /events/:id/image`), static hosting under `/media`, and file cleanup
  when a poster is replaced, removed or its event is deleted.
- Events also carry an optional `artist` (performer/host name) used by the booking flow.
- Tests: auth, events, bookings, app — 40 passing; coverage ~90% statements.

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
  Events (yellow hero with the search pill, all category circles, results in the
  same poster-carousel rail), Login, Register, My Bookings, Admin dashboard,
  NotFound.
- Components: Layout/TopBar/SideRail/Footer, EventCarousel, PosterEventCard,
  EventPoster (real poster with generated-artwork fallback),
  BookingFlow (four-step dialog: details → seats → payment → confirmation),
  EventFormModal (with poster upload/preview/remove + artist field), AddSeatsModal,
  ProtectedRoute + AdminRoute, Modal, Spinner, CategoryArtwork, SearchFilters,
  Toast system.
- Booking flow: guests can open the event details window (big poster, artist,
  showtime, venue, price) but "Book tickets" sends them to `/login`; signed-in users
  get a BookMyShow-style seat map (rows A–L, legend, deterministic booked seats),
  ticket quantity controls (max 10), live total, demo UPI/card checkout and a
  confirmation card with booking reference.
- Real posters for the seeded events in `backend/public/images`; admin uploads land
  in `backend/public/uploads` and are served from `/media`. The admin catalogue and
  booking surfaces show the poster when one exists.
- Public event browsing and city switching need no login; booking prompts sign-in.
- Auth context persists user/token in localStorage.

### Process
- Session-wise prompt logs in `prompts/sessions/`.
- `AGENTS.md` instructs every future session to read status, log prompts, update docs.

---

## Still left to do

- [x] Run the full app (backend + frontend) and smoke-test the real flow:
      register → login → browse/search → book → view bookings → cancel →
      admin login → create/edit event → add seats → delete.
      — verified 2026-12-13 against the live API (all endpoints 2xx/expected) and
      captured UI screenshots for home, events, details, seat map, bookings, admin.
- [x] Write root `README.md`: prerequisites, env vars, DB setup, commands,
      test accounts, API endpoint table, screenshots + mandatory "My AI Usage".
- [x] Add `TEST-REPORT.md` with the suite results and coverage table.
- [x] Export raw AI transcript JSON (`opencode session export --sanitize`) to
      `prompts/raw/` for the assessment's unedited-history requirement.
- [x] Verify `backend/.env.example` matches what a fresh clone needs
      (NODE_ENV, PORT, DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, BCRYPT_ROUNDS, CORS_ORIGIN).
- [x] Cross-check features/routes against the assessment PDF
      (`prompts/Event Ticket Booking System Incubyte Assessment.pdf`) — every required
      endpoint, business rule and UI feature is present.
- [x] Final cleanup: no secrets in version control (`.env`, `.env.test` ignored),
      backend tests + typecheck + frontend build green.
- [ ] **Commit the outstanding work.** The repo currently has only 2 commits and many
      uncommitted changes; the assessment requires all work committed with AI
      co-author trailers. TDD red/green history is thin (one large early commit).
- [ ] (Optional) Deploy to a live host for brownie points.
- [ ] **Render + Railway**: backend is live on Render against a Railway Postgres, but the
      Railway DB had no tables. Fixed in-repo: `prisma` moved to dependencies, `start:prod`
      runs `prisma migrate deploy`, `render.yaml` added, README deployment section written.
      Remaining: commit + push, then redeploy on Render (or run `npx prisma migrate deploy`
      once against the Railway public URL) and seed demo data.

---

## Next-up sheet (do in this order)

| # | Task | Why | Done when |
|---|------|-----|-----------|
| 1 | Commit outstanding work with descriptive messages + AI co-author trailers | Deliverable: "anything not committed will not be included" | Working tree clean, history tells the story |
| 2 | Confirm raw AI history in `prompts/raw/` is complete and current | Mandatory assessment deliverable | Every session exported, sanitized, valid JSON |
| 3 | (Optional) Deploy the app | Brownie points | Public URL works end-to-end |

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
| 04 | 2026-12-12 | `/events` reuses the home poster cards, real event posters in the seed, admin poster upload/remove, `/media` static hosting; then yellow hero + carousel results on `/events`; then the multi-step booking flow (details → seat map → payment → confirmation) with an artist field | `sessions/2026-12-12-session-04.md` |
| 05 | 2026-12-13 | Full API smoke test, README + TEST-REPORT, screenshots, raw AI history export, final verification | `sessions/2026-12-13-session-05.md` |
