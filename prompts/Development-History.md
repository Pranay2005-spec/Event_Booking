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

### Current verification
- Backend: `npm test` passes 33 tests; `npm run typecheck` and `npm run build` pass.
- Frontend: `npm run build` (`tsc --noEmit && vite build`) passes.
- End-to-end smoke test of the running app is still pending.

### Notes
- The Incubyte assessment PDF is in `prompts/` (`Event Ticket Booking System Incubyte Assessment.pdf`); features were implemented from it plus the user's corrections.
- Test accounts: `admin@eventhub.dev` / `Admin@123`, `user@eventhub.dev` / `User@123`.
