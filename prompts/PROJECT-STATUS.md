# Project Status — Event Ticket Booking System

> **Read this first in every session.** Last updated: 2026-12-13 (session 06, prompt 4).

---

## Where we are (one glance)

| Area | Status | Evidence |
|------|--------|----------|
| PostgreSQL + Prisma (dev + test DBs) | ✅ Done | migrations applied, seed loaded |
| Backend API (auth, events, bookings, admin) | ✅ Done | audited against PDF; 41/41 tests passing |
| Backend typecheck + build | ✅ Passing | `npm run typecheck`, `npm run build` |
| Backend coverage | ✅ ~90% stmts / lines | `npm run test:coverage` |
| Frontend (React + TS + Tailwind + Axios) | ✅ Built | `npm run build` passes, dist generated |
| Frontend visual redesign (Dribbble art style) | ✅ Done | new theme tokens, doodles, side rail |
| Event posters + admin image upload | ✅ Done | `/media` static files, `POST/DELETE /events/:id/image`, 9 seeded posters |
| Multi-step booking flow | ✅ Done | details (poster/artist/showtime) → seat map + quantity → payment → confirmation |
| Admin control (private routes) | ✅ Done | `AdminRoute` guard + `authorize(ROLE.ADMIN)` |
| Two-step login + sign-out confirmation | ✅ Done | email → password flow; confirm dialog before logout |
| Admin self-booking | ✅ Done | Book action in admin catalogue + admin login lands on home |
| Leaflet nearby map + India location picker | ✅ Done | 28 states + 8 UTs, 100+ cities, OSM tiles, geolocation |
| End-to-end smoke test | ✅ Done | API flow (register→login→book→cancel→admin CRUD) exercised live; UI screenshots of all key screens |
| Root README / API docs / AI usage | ✅ Done | `README.md` with setup, API table, screenshots, "My AI Usage" |
| Test report | ✅ Done | `TEST-REPORT.md` (41/41, coverage table) |
| Raw AI history export | ✅ Done | `prompts/raw/*.json` from `opencode session export --sanitize` |
| Final assessment review | ✅ Done | endpoints + rules verified; all work committed with AI co-author trailers |

**Current state:** complete — feature-complete, redesigned, map-enabled, docs and tests green, and
the whole tree committed. The only optional item left is a live deployment.

---

## What is done

### Backend
- Prisma models: `User`, `Event`, `Booking`; enums `Role`, `BookingStatus`.
- Indexes for discovery/lookups; DB-level checks on seats, price, quantity, date order.
- Deterministic seed: admin, demo user, eleven events across five cities.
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
- Tests: auth, events, bookings, app — 41 passing; coverage ~90% statements.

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
- Pages: Home (doodle hero + search pill with the location picker + auto-playing
  BookMyShow-style "Top events" poster rail + Trending events + Leaflet nearby map +
  Events near you), Events (yellow hero with the search pill, location filter, and a
  scrolling category chip rail inside the results carousel), Login, Register,
  My Bookings (compact horizontal ticket cards), Admin dashboard, NotFound.
- Components: Layout/TopBar/SideRail/Footer, EventCarousel, CategoryRail,
  PosterEventCard, EventPoster (real poster with generated-artwork fallback),
  LocationPicker (state → city modal with geolocation), NearbyMap (Leaflet + OSM),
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
- Public event browsing and location switching need no login; booking prompts sign-in.
- Location: `utils/india.ts` holds all 28 states + 8 UTs with capitals/major cities and
  coordinates; the picker offers state → city (plus All India), persists the choice in
  `localStorage`, and "Use my current location" snaps browser geolocation to the nearest
  covered city. The nearby map centres on the selection and draws an OSM pin per event;
  unknown event cities are skipped.
- Login: two-step email → password flow with step indicator, remembered email, Caps Lock
  warning, show/hide password, inline errors and one-click demo accounts. Direct logins
  (including admins) land on Home so anyone can start booking; `/admin` stays one click
  away in the rail.
- Sign-out: the top-bar action opens a confirmation dialog (Stay signed in / Yes, sign
  out) before clearing the session.
- Admin booking: the admin catalogue has a Book action per event that opens the normal
  booking flow; login no longer forces admins into `/admin`.
- Events page: the category selector is a horizontally scrolling chip rail (All events +
  7 categories) rendered inside the results carousel, so filtering never moves the page.
- My Bookings: each ticket is a compact horizontal card — poster thumbnail, status chip,
  title, date/venue/tickets, paid amount — with the cancel action in a footer strip on
  mobile and a right-hand rail on desktop. A card is ~180px tall instead of full-screen.
- Auth context persists user/token in localStorage.

### Process
- Session-wise prompt logs in `prompts/sessions/` (historical; prompt logging retired 2026-12-13
  by user request — new work is recorded in this status file and `Development-History.md`).
- `AGENTS.md` instructs every future session to read status, update docs, and verify with tests.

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
- [x] **Commit this session's work.** All session-06 changes (login wizard, sign-out confirm,
      admin self-booking, Leaflet map, category rail, compact wallet cards, docs, screenshots)
      are committed with the AI co-author trailer.
- [x] Export the session-06 transcript to `prompts/raw/` (`--sanitize`, valid JSON, no secrets).
- [ ] (Optional) Deploy to a live host for brownie points.
- [x] **Render + Railway**: backend is live on Render against a Railway Postgres, but the
      Railway DB had no tables. Fixed in-repo: `prisma` moved to dependencies, `start:prod`
      runs `prisma migrate deploy`, `render.yaml` added, README deployment section written.
      Committed and pushed to `origin/dev` (`027fdd5`). Remaining (optional): redeploy on
      Render (or run `npx prisma migrate deploy` once against the Railway public URL) and seed
      demo data.

---

## Next-up sheet (do in this order)

| # | Task | Why | Done when |
|---|------|-----|-----------|
| 1 | ~~Commit outstanding work with descriptive messages + AI co-author trailers~~ | Deliverable: "anything not committed will not be included" | ✅ Working tree clean |
| 2 | ~~Confirm raw AI history in `prompts/raw/` is complete and current~~ | Mandatory assessment deliverable | ✅ Session 06 exported, sanitized, valid JSON |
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
| 06 | 2026-12-13 | Two-step login redesign, logout confirmation, admin self-booking, Leaflet nearby map with all Indian states/UTs + geolocation | `sessions/2026-12-13-session-06.md` |
