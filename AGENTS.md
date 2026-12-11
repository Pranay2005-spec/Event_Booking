# Project memory — read this first

This repository is an **Event Ticket Booking System** (Incubyte assessment):
`backend/` (Node + Express + TypeScript + Prisma + PostgreSQL) and
`frontend/` (React + TypeScript + Tailwind + Axios).

## Mandatory start-of-session routine

1. Read `prompts/PROJECT-STATUS.md` — current state, what is left, and the next-up sheet.
2. Read the most recent file in `prompts/sessions/` — the previous session's prompts and outcome.
3. Skim `prompts/Development-History.md` for the technical history.
4. Only then start working. Never repeat completed setup or ask the user to re-explain the project.

## Session-wise prompt logging (do this automatically)

- Each chat session gets its own file: `prompts/sessions/YYYY-MM-DD-session-NN.md`.
  - Determine the next number by listing `prompts/sessions/`; if no file exists for today, create one.
- Immediately log the user's **first prompt verbatim** in that file, under a `## Prompt 1` heading.
  Append every later prompt verbatim as `## Prompt N` as the session continues.
- At the end of the session, add an `## Outcome of this session` section summarizing what changed.
- Do **not** ask the user to say "save the prompt" — do it without being told.

## End-of-session maintenance

Update these files before finishing any work:

1. `prompts/PROJECT-STATUS.md` — tick off finished items, update "Where we are", "Still left", and the next-up sheet.
2. `prompts/Development-History.md` — append a dated entry describing what was implemented/verified.
3. The current session file — outcome summary.

## Ground rules

- Work autonomously: inspect files, implement, run tests, fix errors.
- Keep the backend MVC structure: `config / models / controllers / services / routes / middleware / tests`.
- Do not add features or endpoints beyond the assessment requirements.
- Verify changes with `npm test` (backend) and `npm run build` (frontend) before reporting success.
- Do not commit secrets; `.env` files stay out of version control.

## Quick commands

```bash
# backend
cd backend && npm run dev        # API on http://localhost:5000
cd backend && npm test           # 33 tests
cd backend && npm run typecheck
cd backend && npm run db:seed

# frontend
cd frontend && npm run dev       # http://localhost:5173 (proxies /api -> :5000)
cd frontend && npm run build
```
