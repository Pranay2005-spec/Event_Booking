# EventHub — Event Ticket Booking System

A full-stack event ticket booking platform built for the **Incubyte TDD Kata**. It ships a
REST API with JWT authentication and role-based admin access, a PostgreSQL database managed by
Prisma, and a polished, responsive React single-page app with a BookMyShow-style seat picker.

Visitors can browse and search events without logging in. Signed-in users can pick seats, book
tickets and cancel eligible bookings. Admin users get a private studio to create, update and
delete events, upload posters, and add seats.

---

## Screenshots

| Home | All events |
|------|-----------|
| ![Home](docs/screenshots/home.png) | ![Events](docs/screenshots/events.png) |

| Event details | Seat picker |
|---------------|-------------|
| ![Event details](docs/screenshots/booking-details.png) | ![Seat map](docs/screenshots/seat-map.png) |

| My bookings | Admin studio |
|-------------|--------------|
| ![My bookings](docs/screenshots/my-bookings.png) | ![Admin](docs/screenshots/admin.png) |

| Nearby map (Leaflet) | Login |
|----------------------|-------|
| ![Nearby map](docs/screenshots/nearby-map.png) | ![Login](docs/screenshots/login.png) |

| Register | Mobile home |
|----------|-------------|
| ![Register](docs/screenshots/register.png) | ![Mobile home](docs/screenshots/home-mobile.png) |

---

## Features

### Backend
- **Auth**: register / login with bcrypt password hashing and JWT bearer tokens.
- **Events**: public listing and rich search (name, venue, city, category, date range, price
  range), admin-only create / update / delete.
- **Posters**: admin-only image upload and removal (JPEG/PNG/WebP/GIF, 5 MB cap) served from
  `/media`; the old file is cleaned up when replaced or removed.
- **Bookings**: atomic seat reservation, per-user booking list, and cancellation that restores
  seats. A user can only cancel their own booking, only before the event starts, and never twice.
  Admins can book tickets for themselves just like any other signed-in account.
- **Validation & safety**: Zod request schemas, centralized error handling, Helmet, CORS and rate
  limiting.
- **Seeded demo data**: an admin, a demo user, and eleven events spread across five cities with
  real poster art.

### Frontend
- React 19 + TypeScript + Tailwind 4 SPA built with Vite.
- Warm, playful design system (Manrope display type, Caveat accents, sticker shadows, hand-drawn
  inline SVG doodles) with a responsive layout — side rail on desktop, floating dock on mobile.
- Home and `/events` browse pages with a searchable location picker covering **all 28 states and
  8 union territories of India** (plus 100+ cities), category shortcuts, live search and an
  auto-playing poster carousel.
- The events page keeps its category filter as a scrollable chip rail **inside the results
  carousel**, so switching between concerts, theatre, sports, food, conferences, workshops and
  business events never leaves the line-up.
- A **Leaflet / OpenStreetMap** nearby map with event pins, a selected-event preview card and
  one-click booking, plus **use my current location** (browser geolocation mapped to the nearest
  Indian city).
- Two-step login (email → password) with remembered email, Caps Lock warning, show/hide password
  and one-click demo accounts.
- Sign-out always asks for confirmation before clearing the session.
- Four-step booking flow: **details → seats → payment → confirmation**, including a BookMyShow-style
  auditorium seat map, quantity controls (up to 10), demo UPI/card checkout and a booking receipt.
- Guests can read full event details; selecting seats requires sign-in.
- My Bookings ticket wallet with compact ticket cards (poster, status, date, venue, seats and
  amount in one glance) and cancellation.
- Admin studio for event CRUD, poster upload, adding seats — and booking tickets directly from the
  catalogue.
- Client-side route guards (`ProtectedRoute`, `AdminRoute`) backed by server-side role checks.

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, Express 4, TypeScript, Prisma 6 |
| Database | PostgreSQL |
| Auth | JWT (`jsonwebtoken`), bcryptjs |
| Validation | Zod |
| Testing | Vitest, Supertest |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7, Axios, Leaflet |
| Maps | Leaflet 1.9 + OpenStreetMap tiles |
| Uploads | Multer |

---

## Project structure

```
event-ticket-booking/
├── backend/
│   ├── prisma/            # schema, migrations, seed
│   ├── public/            # seeded posters + runtime uploads (served at /media)
│   └── src/
│       ├── config/        # env + database client
│       ├── controllers/   # request handlers + Zod schemas
│       ├── middleware/    # auth, errors, rate limit, upload
│       ├── models/        # Prisma data access + serializers
│       ├── routes/        # Express routers
│       ├── services/      # business logic
│       └── tests/         # Vitest + Supertest integration tests
├── frontend/
│   └── src/
│       ├── api/           # Axios client + service functions
│       ├── components/    # UI, booking flow, layouts, guards
│       ├── context/       # auth + toast providers
│       ├── pages/         # routed pages
│       └── utils/         # formatting + category helpers
├── docs/screenshots/      # README screenshots
└── prompts/               # AI chat history (session logs, status, history)
```

---

## Prerequisites

- **Node.js 20+** (tested on Node 22)
- **PostgreSQL 14+** running locally
- npm

---

## Setup and run

### 1. Backend

```bash
cd backend
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

Edit `backend/.env` and set at least `DATABASE_URL` and a long random `JWT_SECRET`
(**at least 32 characters**):

```dotenv
NODE_ENV=development
PORT=5000
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/event_ticket_booking?schema=public"
JWT_SECRET="replace-with-a-long-random-secret-at-least-32-characters"
JWT_EXPIRES_IN="7d"
BCRYPT_ROUNDS=10
CORS_ORIGIN="http://localhost:5173"
```

Create the database (if it does not exist), then apply migrations and seed:

```bash
# from psql, or any Postgres client:
#   CREATE DATABASE event_ticket_booking;

npm run db:migrate     # prisma migrate dev
npm run db:seed        # admin + demo user + eleven events
npm run dev            # API on http://localhost:5000
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

Vite proxies `/api` and `/media` to `http://localhost:5000`, so no frontend env vars are needed.

### 3. Test accounts (from the seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@eventhub.dev` | `Admin@123` |
| User | `user@eventhub.dev` | `User@123` |

---

## API reference

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Log in and receive a JWT |
| GET | `/events` | Public | List all upcoming events |
| GET | `/events/search` | Public | Search by name, venue, city, category, date or price range |
| POST | `/events` | Admin | Create an event |
| PUT | `/events/:id` | Admin | Update an event |
| DELETE | `/events/:id` | Admin | Delete an event |
| POST | `/events/:id/add-seats` | Admin | Add seats to an event |
| POST | `/events/:id/image` | Admin | Upload a poster (multipart field `image`) |
| DELETE | `/events/:id/image` | Admin | Remove a poster |
| POST | `/events/:id/book` | User | Book tickets (`{ "tickets": 2 }`) |
| GET | `/bookings/me` | User | List the caller's bookings |
| POST | `/bookings/:id/cancel` | User | Cancel the caller's own booking |

Protected endpoints expect `Authorization: Bearer <token>`. Errors use a consistent shape:

```json
{ "error": { "message": "..." } }
```

### Business rules enforced

- **Unique event code** — duplicate codes are rejected with a clear error on create and update.
- **Ticket count** — whole number ≥ 1 and ≤ seats available; invalid requests change nothing.
- **No past events** — past events cannot be booked and cannot be cancelled.
- **Booking record** — stores user, event, tickets, total price, booking time and status.
- **Cancellation** — only the owner, only before the event starts, never twice; seats are restored.
- **Seats** — reservations are atomic, so concurrent bookings cannot oversell.

---

## Testing

The backend has an integration test suite that runs against an isolated PostgreSQL test database.

```bash
cd backend
npm test               # Vitest + Supertest
npm run test:coverage  # with V8 coverage report
npm run typecheck      # tsc --noEmit
```

To run tests, create `backend/.env.test` (see `.env.example`) pointing at a separate database such
as `event_ticket_booking_test`. `vitest.config.mts` loads it automatically.

**Latest results** (full report: [`TEST-REPORT.md`](TEST-REPORT.md)):

- **41 / 41 tests passing** across 4 files (`auth`, `events`, `bookings`, `app`).
- **Coverage:** 90.7% statements, 68.9% branches, 96.3% functions, 90.6% lines.

Frontend verification:

```bash
cd frontend
npm run build          # tsc --noEmit + vite build
```

---

## Deployment (Render + Railway)

The backend is designed to run on Render against a Railway PostgreSQL database.

### Railway (database)

1. Create a **PostgreSQL** service on Railway.
2. Open the service → **Connect** and copy the **public** connection URL
   (`DATABASE_PUBLIC_URL`, not the internal one — Render is outside Railway's private network).
3. Keep it handy for Render's `DATABASE_URL`. If Prisma reports an SSL error, append
   `?sslmode=require`.

### Render (backend)

Create a **Web Service** from this repository with:

| Setting | Value |
|---------|-------|
| Root Directory | `backend` |
| Build Command | `npm install && npm run build` |
| Start Command | `npm run start:prod` |

`start:prod` runs `prisma migrate deploy` before booting the API, so **every deploy applies the
Prisma migrations** and creates/updates the tables. Set these environment variables:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Railway **public** connection URL |
| `JWT_SECRET` | a long random string (**at least 32 characters**) |
| `JWT_EXPIRES_IN` | `7d` |
| `BCRYPT_ROUNDS` | `10` |
| `CORS_ORIGIN` | your deployed frontend origin (e.g. `https://your-frontend.vercel.app`) |

A `render.yaml` blueprint is included so a Blueprint deploy configures all of this automatically.

### First-time migration + demo data

If the Railway database is empty ("no tables"), apply the schema once. Either redeploy on Render
with `npm run start:prod` as the Start Command, or run it from your machine against the Railway URL:

```bash
cd backend
$env:DATABASE_URL="postgresql://postgres:PASSWORD@HOST:PORT/railway?sslmode=require"
npx prisma migrate deploy      # creates all tables
npm run db:seed                # admin + demo user + eleven events (idempotent)

# PowerShell: clear the temporary override afterwards
Remove-Item Env:\DATABASE_URL
```

> `prisma` is a **production dependency**, so the CLI is installed on Render and `migrate deploy`
> works at boot. `tsx` is only needed to run the optional seed (it is installed during the build).

---

## My AI Usage

### Tools used
- **DeepSeek** (via an AI coding agent) was the primary assistant throughout the build.
- The agent worked inside the repository with access to the terminal, so it could scaffold files,
  run the test suite, debug failures, and verify the UI in a headless browser.

### How I used it
- **Scaffolding and structure** — generated the initial Express + Prisma + TypeScript backend layout
  (`config / controllers / services / models / routes / middleware / tests`) and the Vite + React +
  Tailwind frontend shell.
- **Backend logic** — helped draft controllers, services, Zod schemas and Prisma models, then I
  reviewed and corrected the business rules (seat reservation, cancellation, duplicate codes).
- **Tests** — generated the Vitest/Supertest integration tests and the deterministic seed data, and
  used coverage output to find untested branches.
- **Frontend** — built the design system, components (booking flow, seat map, admin studio) and the
  responsive layouts, iterating on visual feedback.
- **Debugging** — diagnosed build, type and runtime errors; fixed migration and upload issues; and
  drove a headless Chrome session to smoke-test real flows and capture the screenshots above.
- **Documentation and process** — wrote this README, the test report, the session logs in `prompts/`,
  and kept the project status files current.

### Reflection
Using AI as a *pair* rather than an oracle was the key difference. It accelerated boilerplate,
test generation and the visual build dramatically, but every business rule still needed a human
check — the seat-restoration-on-cancel logic, the "no double cancel" guard, the atomic decrement and
the validation edges are exactly where I reviewed and corrected its output. The most valuable habit
was keeping the feedback loop tight: run the tests, build, and the browser after every change so the
agent's suggestions were verified immediately instead of trusted blindly.

---

## Notes

- **AI chat history** lives in `prompts/`. The `prompts/raw/` folder contains the raw JSON
  exports produced directly by the AI tool (`opencode session export --sanitize`), with
  credentials redacted as the assessment permits. The `prompts/sessions/` files are the
  human-readable per-session logs, and `PROJECT-STATUS.md` / `Development-History.md` track
  progress.
- Seed posters are stored in `backend/public/images`; admin uploads go to `backend/public/uploads`
  (git-ignored) and are served from `/media`.
- `.env` files are never committed; use `.env.example` as the template.

## License

ISC
