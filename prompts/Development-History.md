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
- Switched the carousel to a BookMyShow-style poster rail: portrait `PosterEventCard`s (artwork, date chip, title, category · city, date/time, price and a "Book tickets" link) that advance one card at a time every 5s, loop after the last card, pause on hover/focus/touch, respect `prefers-reduced-motion`, and include prev/next arrows.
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
- Confirmed carousel autoplay in-browser via CDP and confirmed the city selector swaps the Trending/Near-you rails (Mumbai → Delhi) and persists the choice in `localStorage`.
