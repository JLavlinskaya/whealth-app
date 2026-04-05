# whealth-app — Database

Supabase (PostgreSQL) stores only **minimal cycle sync fields** per user. All phase and cycle logic runs on the client; no cycle history is stored on the server.

---

## Environment

Add to `.env.local`:

- `SUPABASE_URL` — Project URL from Supabase dashboard
- `SUPABASE_SERVICE_ROLE_KEY` — Service role key (server-only; used by API routes)

See `.env.example` for variable names.

---

## Schema

### Table: `public.user_cycle_settings`

One row per user (keyed by auth provider user id, e.g. Clerk `user_id`). Used by `GET/PUT /api/me/cycle`.

| Column                    | Type        | Nullable | Constraints / Notes |
|---------------------------|-------------|----------|----------------------|
| `user_id`                 | `text`      | NOT NULL | Primary key (e.g. Clerk user id). |
| `last_period_start`       | `date`      | NOT NULL | First day of last period (YYYY-MM-DD). |
| `cycle_length`            | `integer`   | NOT NULL | Usual cycle length in days. Check: 21–45. |
| `luteal_length`           | `integer`   | NULL     | Optional. Check: 10–18 if set. |
| `updated_at`              | `timestamptz` | NOT NULL | Default `now()`. |
| `period_length`           | `integer`   | NULL     | Usual period length in days (1–10). Used for phase logic (menstrual = days 1–period_length). |
| `onboarding_completed_at` | `timestamptz` | NULL   | Set when user completes onboarding; used to show “Set your cycle” vs “Onboarding”. |

**Table comment:** Minimal cycle sync fields per user; no phase or action logic on server.

**Column comments:**

- `period_length`: Usual period length in days (1–10); used for phase logic (menstrual = days 1–period_length).
- `onboarding_completed_at`: Set when user completes onboarding; used to show Set your cycle vs Onboarding.

---

## API ↔ DB mapping (camelCase in API, snake_case in DB)

| API (JSON)              | DB column                |
|-------------------------|--------------------------|
| `lastPeriodStart`       | `last_period_start`      |
| `cycleLength`           | `cycle_length`           |
| `lutealLength`          | `luteal_length`          |
| `periodLength`          | `period_length`          |
| `onboardingCompletedAt` | `onboarding_completed_at` |

---

## Migrations

Run in order (oldest first).

### 1. Create table (Story 2.1)

**File:** `supabase/migrations/20260210000000_user_cycle_settings.sql`

Creates `user_cycle_settings` with: `user_id`, `last_period_start`, `cycle_length`, `luteal_length`, `updated_at`.

### 2. Add period_length and onboarding_completed_at (Story 5.1)

**File:** `supabase/migrations/20260211000000_add_period_length_and_onboarding.sql`

Adds columns: `period_length`, `onboarding_completed_at`.

**You must run this migration** after the first one; otherwise `GET /api/me/cycle` will fail (e.g. “Failed to load cycle settings”) because the API selects these columns.

### 3. Enable Row-Level Security (security fix)

**File:** `supabase/migrations/20260405000000_enable_rls_user_cycle_settings.sql`

Enables RLS on `user_cycle_settings`. No permissive policies are added — all application access uses the service role key (server-side only), which bypasses RLS. This blocks any direct client access via the anon or authenticated key.

---

## How to run migrations

**Option A — Supabase Dashboard**

1. Open [Supabase](https://supabase.com/dashboard) → your project → **SQL Editor**.
2. Run the contents of `20260210000000_user_cycle_settings.sql`.
3. Then run the contents of `20260211000000_add_period_length_and_onboarding.sql`.

**Option B — Supabase CLI**

From the project root:

```bash
npx supabase db push
```

(Or apply the migration files in order using your usual Supabase workflow.)

---

## What is not stored

- No cycle history (client-only; see Epic 8).
- No phase or action data (computed on the client).
- No Apple Health or other import data (client-only).
