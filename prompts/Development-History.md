# Development History

## 2026-12-11

### Environment and database
- Verified PostgreSQL 19 is running locally.
- Corrected `DATABASE_URL` to use the `postgres` user, URL-encoded password, and `event_ticket_booking` database.
- Added `.env.example` and an isolated `.env.test` pointing to `event_ticket_booking_test`.
- Created the test database.
- Verified Prisma 6 configuration and generated the client.

### Database design
- Added `User`, `Event`, and `Booking` models with `Role` and `BookingStatus` enums.
- Added indexes for event discovery and booking lookups.
- Added database-level checks for seat counts, prices, booking quantity, and event date order.
- Applied the initial migration and a data-constraints migration to both development and test databases.
- Added a deterministic seed with an admin, a demo user, and six sample events.

### Backend
- Implemented JWT authentication, password hashing, role-based authorization, validation, centralized errors, rate limiting, CORS, and Helmet.
- Implemented event listing, event search, admin event CRUD + add seats, ticket booking with atomic seat reservation, the user's booking list, and booking cancellation with seat restoration.
- Added integration tests using Vitest and Supertest against PostgreSQL.
- Restructured the backend into `config`, `models`, `controllers`, `services`, `routes`, `middleware`, and `tests`.
- Removed the previous `lib`, `utils`, `types`, and `modules` folders.
- Removed convenience endpoints that were not part of the core requirements: health check, event categories, and admin dashboard statistics.
- Preserved TypeScript configuration and dependencies.

### Verification
- `npm run typecheck` passes.
- `npm run build` passes.
- `npm test` passes: 28 tests (backend at refactor time; 33 once the full suite was in place).
- `npm run test:coverage` passes thresholds: 91.02% statements, 71.61% branches, 96.1% functions, 90.93% lines.

### Frontend
- Scaffolded Vite + React 19 + TypeScript with Tailwind CSS 4 and Axios.
- Added an Axios client with a bearer-token request interceptor, a 401 interceptor that clears the session, and a shared API-error reader.
- Added `AuthContext` (localStorage persistence, login/register/logout) and `ToastContext`.
- Built pages: Home (search, category/date filters, event cards), Login, Register, My Bookings, Admin, NotFound.
- Built components: Layout, Navbar, Footer, BookingModal, EventFormModal, AddSeatsModal, ProtectedRoute/AdminRoute, Modal, Spinner, CategoryArtwork.
- Configured the Vite dev proxy so `/api` forwards to `http://localhost:5000`.
- Added client-side route protection: `ProtectedRoute` requires login, `AdminRoute` requires the admin role.

### Admin control
- Admin routes are private in both layers: the API uses `authenticate` + `authorize(Role.ADMIN)`, and the UI wraps `/admin` in `AdminRoute`.
- Admin dashboard supports creating, editing, deleting events and adding seats.

### Process and project memory
- Added `prompts/sessions/` with one file per chat session containing verbatim prompts and an outcome summary.
- Added `AGENTS.md` at the repo root so every new session reads the project status first, logs prompts automatically, and updates the docs at the end.
- Added `prompts/PROJECT-STATUS.md` as the single source of truth for current state and the next-up sheet.
- Split the original `prompts/Prompts.txt` into session files; it is now an index.

### Frontend visual redesign (Dribbble art direction)
- Rebuilt the design system in `index.css`: warm-yellow `sun`, off-white `canvas`/`paper`, cream/sand, lime, mint, grape tokens; Manrope display + body with Caveat accents; sticker shadows, dotted halftone, pill buttons.
- Added `Doodles.tsx` with hand-drawn inline SVGs (ticket, calendar, megaphone, starburst sticker, sparkles, squiggle, repeating crowd silhouette) so no third-party artwork is copied.
- Rebuilt `EventCard` (yellow date badge, heart toggle, teal book button), `CategoryArtwork` (flat color scene, badge icon, corner ticket stub), `SearchFilters` (white pill bar + teal action), `Footer` (link columns + crowd silhouette) and `AuthShell`.
- Rebuilt `HomePage` as a landing page: doodle hero + search pill, category circles, top events grid, lime "Events for you" band with countdowns, beige upcoming list, FAQ accordion and mint newsletter card.
- Restyled Login/Register, My Bookings (ticket wallet + stat cards), Admin (stat tiles + catalogue table), modals, toasts, spinner and 404 page.
- Navigation concept changed per user feedback: `TopBar` is now transparent/blended and carries only the brand and session actions; primary navigation moved to a round `SideRail` (72px gutter, tooltips, active pill) that becomes a floating round dock below `lg`. Pages received top padding to clear the blended bar.

### Verification after redesign
- `npm run build` (`tsc --noEmit && vite build`) passes.
- Verified pages in a real browser (headless Chrome over CDP): home, login, admin, my-bookings and the booking modal at 1440px, plus home at 390px.
- Backend unchanged; `npm test` still 33 passing.

### Notes
- The Incubyte assessment PDF is in `prompts/` (`Event Ticket Booking System Incubyte Assessment.pdf`); features were implemented from it plus the user's corrections.
- Test accounts: `admin@eventhub.dev` / `Admin@123`, `user@eventhub.dev` / `User@123`.
- Art direction reference: Dribbble shot 25844846 "Event Booking Landing Page" (visual language only; all illustrations are original inline SVG).
- Navigation: side rail on `lg+`, floating round dock below `lg`; the top bar is intentionally blended (no background or border) and holds only the brand and session actions.

## 2026-12-12

### Focused home page and BookMyShow-style rails
- Reworked the home page into a landing view with only the hero search, a "Top events" carousel and two browse rails; removed the category circles, "Events for you" band, upcoming list, FAQ and newsletter sections.
- Switched the carousel to a BookMyShow-style poster rail: portrait `PosterEventCard`s (artwork, date chip, title, category Â· city, date/time, price and a "Book tickets" link) that advance one card at a time every 5s, loop after the last card, pause on hover/focus/touch, respect `prefers-reduced-motion`, and include prev/next arrows.
- Added two more sections on the home page: **Trending events** (city picks ranked by fewest seats left, so they read as "filling fast") and **Events near you** (the selected city's upcoming shows).
- Added a **city selector** to the search pill, with the choice persisted in `localStorage`; browsing shows is fully public, so a visitor can switch cities and view shows without logging in.
- Extended `EventCard` with `size`/`bookButton` variants and `CategoryArtwork` with a `large` badge variant (kept for the events/admin views).
- Home search now filters the carousel in place and a "See all" link leads to the events page.

### City-aware events
- Added `Event.city` (`VARCHAR(80)`, default `Mumbai`, indexed) with migration `20261212120000_add_event_city`; the seed now spreads the nine events across Mumbai, Delhi, Bengaluru, Hyderabad and Pune.
- Event search accepts `?city=` and matches it case-insensitively; the create/update schemas accept `city`, and the admin event form gained a City field.
- `Event`/`EventInput`/`EventFilters` types and the poster/event cards now surface `city`.

### Events page and navigation
- Added public `/events` page (`pages/EventsPage.tsx`): page header with the full `SearchFilters` bar, all seven category circles plus "All events", and the full event grid with loading skeletons, error, empty and clear-filter states.
- Simplified the side rail to Home, All events, My bookings and Admin; category shortcuts moved from the rail to the `/events` page.
- Extracted the shared category list to `utils/categories.ts` (used by the search select and the events page).
- Updated the footer "Upcoming events" link to `/events` and registered the route in `App.tsx`.

### Verification
- `npm run build` (TypeScript + Vite) passes; backend `npm run typecheck` passes; `npm test` passes 34/34.
- Verified Home and `/events` in Chrome at 1440px and at an emulated 390px mobile viewport; no horizontal overflow.
- Confirmed carousel autoplay in-browser via CDP and confirmed the city selector swaps the Trending/Near-you rails (Mumbai â†’ Delhi) and persists the choice in `localStorage`.

## 2026-12-12 (session 04)

### Event posters and admin image upload
- Prisma: added optional `Event.imageUrl` (VARCHAR 300) via migration `20261212160000_add_event_image`; the event serializer now returns it with every event.
- Backend upload pipeline (`middleware/upload.ts`): multer disk storage into `backend/public/uploads`, 5 MB limit, JPEG/PNG/WebP/GIF only, UUID filenames, and friendly validation errors.
- New admin-only endpoints: `POST /api/events/:id/image` (multipart field `image`) and `DELETE /api/events/:id/image`. Replacing or removing a poster deletes the old file; deleting an event deletes its poster; a failed lookup cleans up the just-uploaded file.
- Static media: `/media` serves `backend/public` (seed posters in `public/images`, runtime uploads in `public/uploads`, gitignored). Helmet's cross-origin resource policy is relaxed so the Vite frontend can load posters.
- Seed: nine real portrait posters stored in `backend/public/images` and attached to the seeded events; any event without a poster falls back to the generated category artwork.
- Frontend: new `EventPoster` component (image, with graceful fallback to `CategoryArtwork` on missing/failed URLs), used by `PosterEventCard`, the booking modal and My Bookings.
- The `/events` page now uses the same `PosterEventCard` grid as the home carousel (2:3 posters, up to 5 columns at xl) with matching skeletons; the old landscape `EventCard` was removed.
- Admin: the event form gained a poster picker with live preview, client-side type/size checks, "undo selection" and "remove current poster"; create/update then uploads the file. Catalogue rows show poster thumbnails.
- Axios: removed the hard-coded JSON `Content-Type` so FormData uploads get a proper multipart boundary; Vite now proxies `/media` to the API.

### Verification
- Backend tests 40/40 (6 new poster tests covering upload + public serving, replace, remove, validation/authorization, delete cleanup and unknown events); uploads are cleaned between tests.
- Backend `npm run typecheck` / `npm run build` and frontend `npm run build` pass.
- Browser check with headless Chrome (puppeteer-core): `/events` renders all nine seeded posters, the admin table shows thumbnails, and an event created through the admin modal with a poster persisted after reload (then deleted).
- Dev DB reseeded; dev servers restarted (API :5000, Vite :5173).
## 2026-12-13 (session 04 continued)

### Events page hero + carousel results
- `/events` now opens with the same warm-yellow gradient hero as the home page (`hero-sun`), with the ticket/megaphone doodles, a centered title and the search pill inside it, plus the crowd silhouette at the bottom.
- Results moved from a poster grid to the shared `EventCarousel` rail: same poster cards, arrows and skeletons as home. It auto-advances on the default list, stops once a search/category filter is applied, and shows the result count plus "Clear filters" in the header.
- `EventCarousel` gained `showSeeAll` and an `actions` slot so pages can reuse it for result rails without the "See all" link.
- Verified with headless Chrome: search for "comedy" narrows the rail to one event, clearing restores all 11, no console errors and no horizontal overflow at 390px.

## 2026-12-13

### Multi-step booking flow (details ? seats ? payment ? confirmation)
- New `BookingFlow` replaces `BookingModal` on the home and events pages.
- Details: large poster, artist, long date, showtime, venue/city, price/seats, category blurb, "Book tickets". Guests can open it, but pressing "Book tickets" shows a toast and redirects to `/login` with the return path; seat selection stays gated. The page-level auth check in `handleBook` was removed so the details window is public.
- Seats: animated BookMyShow-style auditorium (stage arc, rows A–L, numbered seats, legend, deterministic "already booked" seats, 240-seat max grid), click-to-toggle plus -/+ quantity controls capped at 10, live total, and a sticky summary card.
- Payment: UPI/card choice (demo only), order summary and pay button; creates the booking through the existing `POST /bookings` API.
- Confirmation: booking reference, status, venue, seats, date/time and amount, with links back to browsing or My Bookings.
- Backend: optional `Event.artist` (migration `20261213090000_add_event_artist`), accepted on create/update (empty values clear it) and included in every serialized event; artists seeded for all nine events. The admin event form gained an "Artist / performer" input.
- Verified: backend 40/40 tests, typecheck/build clean; frontend build clean; headless Chrome walked guest ? login ? seats A1/A2 ? payment ? confirmation, then cancelled the booking to restore seats.

## 2026-12-13 (session 05)

### Verification, documentation and submission prep
- Ran the app end-to-end against the live API: register, login, list events, book two tickets (201), list my bookings, cancel (200, status CANCELLED), admin login, create event (201), add seats (200), update (200), delete (200), and confirmed a normal user gets 403 on admin create. Duplicate-code and quantity rules were re-checked through the schemas.
- Backend suite: 40/40 passing; coverage 90.7% statements / 68.9% branches / 96.3% functions / 90.6% lines. 
pm run typecheck clean. Frontend 
pm run build clean.
- Wrote the root README.md: project overview, features, tech stack, structure, full setup (backend + frontend), env vars, seeded test accounts, API reference table, business rules, testing commands, the mandatory **My AI Usage** section, and embedded screenshots.
- Added TEST-REPORT.md with the run summary, reproduction commands, per-file test areas and the coverage table.
- Captured eight screenshots in docs/screenshots (home, events, login, register, booking details, seat map, my bookings, admin) using headless Chrome, driving authenticated screens over the DevTools Protocol.
- Exported the raw AI transcripts for all five project sessions to prompts/raw/*.json via opencode session export --sanitize (credentials redacted, JSON validated).
- Confirmed .env / .env.test are ignored and no secrets are tracked; removed a temporary PDF text extraction.

### 2026-12-13 (session 05) — Render + Railway deployment fix
- Symptom: backend deployed on Render, database on Railway, but the Railway database had no tables because Prisma migrations were never applied against it.
- Moved `prisma` from devDependencies to dependencies so the CLI is installed in production and can run migrations at boot on Render.
- Added scripts: `start:prod` (`prisma migrate deploy && node dist/server.js`) and `db:setup` (`prisma migrate deploy && prisma db seed`). Existing `db:deploy` and `db:seed` retained.
- Added `render.yaml` blueprint (root `backend`, build `npm install && npm run build`, start `npm run start:prod`, health check `/api/events`, secrets synced from the dashboard).
- Documented Render + Railway setup in the README, including the one-time `npx prisma migrate deploy` / `npm run db:seed` command against the Railway public URL and the `?sslmode=require` note.
- Verified locally: `npm install` regenerated the client, `npm run db:deploy` reports no pending migrations, `npm run build` passes.

## 2026-12-13 (session 06)

### Login flow + sign-out confirmation
- Rebuilt `LoginPage` as a two-step flow: email first (with live validation), then password on a second card; a step indicator shows progress and the email step collapses into an "Signing in as ... / Change" chip.
- Added remembered email in `localStorage` (`eventhub:last-email`), Caps Lock detection, show/hide password, inline error alerts and one-click demo sign-in for the seeded user/admin accounts.
- Direct logins now land on Home (or the requested `from` path) for every role, so admins can start booking immediately; `/admin` remains in the side rail.
- Sign-out in `TopBar` now opens a confirmation modal with the account summary and "Stay signed in" / "Yes, sign out" actions before clearing the session and returning Home.

### Admin self-booking
- Confirmed the API already lets any authenticated account book (`POST /events/:id/book` is auth-only, no role gate) and added a regression test: an admin can create a booking and see it in `/bookings/me`.
- Added a Book action to every row/card in the admin catalogue that opens the standard `BookingFlow`; the list refreshes with the new seat count after confirmation.

### Leaflet nearby map + India location picker
- Installed `leaflet` + `@types/leaflet`.
- New `utils/india.ts`: all 28 states and 8 union territories with capitals/major cities and coordinates (100+ cities), aliases (Bangalore/Bombay/Madras/…), haversine distance, nearest-city lookup, event-city ? state mapping and persisted location helpers.
- New `LocationPicker` modal: searchable state list with event counts, city chips for the selected state, "All of India", and "Use my current location" (browser geolocation snapped to the nearest covered city). The choice persists in `localStorage` and is shared by Home and `/events`.
- New lazy-loaded `NearbyMap` (Leaflet + OpenStreetMap): fanned-out event pins with tooltips, fly-to on location change, a selected-event preview card with poster/date/price and a Book button, plus an empty state. Leaflet ships in its own chunk (main bundle stays under 500 kB).
- Home gained an "On the map" section and location-aware Trending/Near-you rails; `/events` filters its carousel by the same location and offers "Search all of India" when a state has no matches.
- Styled Leaflet controls, tooltips and pins to match the sticker design; added the map screenshot to `docs/screenshots/nearby-map.png` and refreshed `login.png`.

### Verification
- Backend: **41/41 tests** (new admin-booking test), coverage 90.7% statements / 68.9% branches / 96.3% functions / 90.6% lines, `tsc --noEmit` clean.
- Frontend: `npm run build` clean; Leaflet split into `NearbyMap` chunk.
- Headless Chrome smoke test: login email ? password step, demo admin sign-in, map renders (11 pins / 5 cities), pin selection card, state/city selection (Maharashtra ? Pune), logout confirmation (stay + confirm), and admin catalogue ? booking flow. Updated README/TEST-REPORT counts to 41.

### Events + wallet polish
- Events page: replaced the wrapped 2-row category circle grid with a `CategoryRail` — a horizontally scrolling chip strip (All events + 7 categories with short labels) rendered inside the results `EventCarousel` via a new `categories` slot, and above the empty/error panels so filtering stays available. Added `short` labels to `utils/categories.ts`.
- My Bookings: rebuilt the booking card as a compact horizontal ticket for every breakpoint — poster thumbnail (86×104 on mobile, 136×136 on desktop), status + booking ref, title, date/venue/tickets, paid amount, and a footer (mobile) or right-hand rail (desktop) for the cancel action. Mobile card height dropped from ~890px to ~180px.
- Refreshed `docs/screenshots/events.png`, `my-bookings.png` and `admin.png`; verified 390px mobile layouts for events, bookings, admin and home in headless Chrome.
