# Story 3.4: Simple cycle analytics (from current cycle data)

Status: done

## Story

As a user,
I want to see simple cycle-based analytics derived from my data,
so that I have optional depth without extra logging.

## Acceptance Criteria

1. **Given** the user has at least last period + cycle length (and optionally imported Apple Health data from Epic 4) **When** they view analytics (e.g. on dashboard or a simple analytics section) **Then** analytics are computed on the client from current cycle and, if present, imported cycle data.
2. **And** no raw cycle history or full export is sent to the server.
3. **And** display is simple (e.g. cycle length trend, current phase summary) per product brief.
4. **And** if only manual params exist, analytics use those; when import exists, they can use it (Epic 4).

## Tasks / Subtasks

- [x] Add src/lib/cycle/analytics.ts with getSimpleAnalytics(params) — client-only (AC: 1, 2)
- [x] Compute cycle length, next expected period, days until next period from params (AC: 1, 4)
- [x] Add "Cycle insights" section on dashboard: typical cycle length, next expected period (AC: 3)
- [x] No analytics or raw data sent to server (AC: 2)
- [x] Extendable for Epic 4 (imported data for e.g. cycle length trend) (AC: 4)

## Dev Notes

- **MVP:** Only manual params → show cycle length and next expected period. Phase summary already on dashboard (Story 3.3).
- **Epic 4:** analytics.ts can later accept optional imported cycle history and expose e.g. cycle length trend.
- **Next expected period:** Computed as first period start date on or after today (lastPeriodStart + N × cycleLength).

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 3.4)
- Product brief: simple cycle analytics, optional depth

## Dev Agent Record

### Completion Notes List

- Added src/lib/cycle/analytics.ts with getSimpleAnalytics(params) returning cycleLength, nextExpectedPeriod, daysUntilNextPeriod. All computed on client from params; no server. Dashboard "Cycle insights" section shows typical cycle length and next expected period (with "in X days" / "today" / "X days ago"). Module structured so Epic 4 can add imported data for trend later.

### File List

- src/lib/cycle/analytics.ts, src/app/(app)/dashboard/page.tsx
