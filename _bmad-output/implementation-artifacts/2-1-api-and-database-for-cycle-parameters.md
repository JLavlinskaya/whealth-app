# Story 2.1: API and database for cycle parameters

Status: done

## Story

As a signed-in user,
I want my cycle parameters saved and loaded from the server,
so that my data persists and is available on other devices.

## Acceptance Criteria

1. **Given** auth provides a user identity **When** the app needs to save or load cycle params **Then** GET and PUT (or PATCH) endpoints exist for cycle params (e.g. `GET/PUT /api/me/cycle`).
2. **And** the API accepts and returns only: lastPeriodStart (date), cycleLength (number), optional lutealLength.
3. **And** the database stores these per user (e.g. one row per user in a profiles or cycle_settings table).
4. **And** API validates input (e.g. cycle length in reasonable range 21–45); returns 400 with `{ error: { code, message } }` on validation failure.
5. **And** API requires authentication; returns 401 when unauthenticated.
6. **And** no phase or action logic runs on the server.

## Tasks / Subtasks

- [x] Add dependencies: zod, @supabase/supabase-js (AC: 2, 4)
- [x] Add Supabase env vars to .env.example (AC: 3)
- [x] Create Zod schema for cycle params in src/lib/validation/cycle.ts (AC: 4)
- [x] Create Supabase server client in src/lib/supabase/server.ts (AC: 3)
- [x] Add DB migration: user_cycle_settings table (AC: 3)
- [x] Implement GET /api/me/cycle — 401 when unauthenticated, 200 + data or null (AC: 1, 2, 5)
- [x] Implement PUT /api/me/cycle — validate body, 400 on validation error, 401 when unauthenticated (AC: 1, 2, 4, 5)
- [x] Ensure no phase/action logic in API (AC: 6)

## Dev Notes

- **Architecture:** API under `src/app/api/me/cycle/route.ts`; camelCase JSON; error shape `{ error: { code, message } }`; dates ISO 8601 (YYYY-MM-DD). DB: snake_case table `user_cycle_settings`.
- **Setup:** Run the SQL in `supabase/migrations/20260210000000_user_cycle_settings.sql` in Supabase SQL Editor (or via Supabase CLI). Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`.

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 2.1)
- Architecture: _bmad-output/planning-artifacts/architecture-whealth-app.md

## Dev Agent Record

### Completion Notes List

- Implemented GET/PUT /api/me/cycle using Clerk auth (userId) and Supabase for persistence. Validation with Zod: lastPeriodStart (YYYY-MM-DD), cycleLength 21–45, optional lutealLength 10–18. Table user_cycle_settings (user_id, last_period_start, cycle_length, luteal_length, updated_at). API returns 401 when unauthenticated, 400 with error object on validation failure. No phase or action logic on server.

### File List

- src/lib/validation/cycle.ts, src/lib/supabase/server.ts, src/app/api/me/cycle/route.ts, supabase/migrations/20260210000000_user_cycle_settings.sql, .env.example
