# Sprint Plan: Epics 5–8 (New scope 2026-02-11)

**Generated:** 2026-02-11  
**Project:** whealth-app  
**Scope:** Period length & Set your cycle (Epic 5), Cycle timeline & phase (Epic 6), Apple Health PDF fix & review-and-edit (Epic 7), Client-only history & portability (Epic 8)

---

## Dependency summary

| Epic | Depends on | Blocks |
|------|------------|--------|
| Epic 5 | Epic 2 (done) | Epic 6 (periodLength, onboarding_completed_at) |
| Epic 6 | Epic 3 (done), **Epic 5** (periodLength) | — |
| Epic 7 | Epic 4 (done) | — |
| Epic 8 | — | **Epic 5.4** (Set your cycle needs history store), **Epic 7.2** (review-and-edit writes to history) |

**Critical:** Story **8.1 (client-only cycle history store)** must be done before **5.4 (Set your cycle — start/end)** and before **7.2 (review-and-edit → history)**.

---

## Sprint 1: Foundation (period length + client history store)

**Goal:** API/DB and onboarding support period length and onboarding_completed_at; client has a cycle history store so Set your cycle and Apple Health confirm can write to it.

| Story ID | Story title | Epic |
|----------|-------------|------|
| 5.1 | API and DB — add period_length and onboarding_completed_at | Epic 5 |
| 5.2 | Onboarding — collect period length and set onboarding_completed_at | Epic 5 |
| 5.3 | Load period length and onboarding_completed_at on app load | Epic 5 |
| **8.1** | **Client-only cycle history store** | Epic 8 |

**Outcome:** Users can set usual period length in onboarding; app knows first-time vs returning; cycle history is persisted only on the client and ready for 5.4 and 7.2.

**Suggested order:** 5.1 → 5.2 → 5.3 (in parallel or after 8.1: 8.1 can start anytime).

---

## Sprint 2: Set your cycle + cycle timeline

**Goal:** Returning users use “Set your cycle” (start/end period); phase uses period length; dashboard shows cycle timeline with current phase highlighted.

| Story ID | Story title | Epic |
|----------|-------------|------|
| 5.4 | Set your cycle — start period / end period (returning users) | Epic 5 |
| 6.1 | Phase logic — use period length (menstrual = 1–periodLength) | Epic 6 |
| 6.2 | Cycle timeline component (phases with current highlighted) | Epic 6 |
| 6.3 | Dashboard — show cycle timeline | Epic 6 |

**Outcome:** Start/end period updates last period and client-only history; phase = days 1–periodLength; dashboard shows timeline with current phase.

**Suggested order:** 6.1 first (phase logic), then 6.2 → 6.3; 5.4 can run in parallel once 8.1 is done.

---

## Sprint 3: Apple Health fix + review-and-edit + export/import

**Goal:** PDF parsing fixed; user reviews and edits parsed data before adding to client history; users can export and import cycle history.

| Story ID | Story title | Epic |
|----------|-------------|------|
| 7.1 | Fix PDF parsing (Apple Health export) | Epic 7 |
| 7.2 | Review and edit parsed data before adding to history | Epic 7 |
| 8.2 | Export cycle history (backup / new device) | Epic 8 |
| 8.3 | Import cycle history (restore / new device) | Epic 8 |

**Outcome:** Apple Health PDF data is correct; user can edit before confirm → client-only history; export/import for backup and new device.

**Suggested order:** 7.1 → 7.2 (review flow uses fixed parser and writes to history); 8.2 and 8.3 can be done in any order or in parallel.

---

## Sprint overview (at a glance)

| Sprint | Epics | Stories | Theme |
|--------|-------|--------|--------|
| **1** | 5, 8 | 5.1, 5.2, 5.3, 8.1 | Period length in API/onboarding + client history store |
| **2** | 5, 6 | 5.4, 6.1, 6.2, 6.3 | Set your cycle (start/end) + phase with period length + timeline |
| **3** | 7, 8 | 7.1, 7.2, 8.2, 8.3 | PDF fix + review-and-edit + export/import |

---

## How to use this plan

1. **Create story files:** For each story, add a file under `_bmad-output/implementation-artifacts/` (e.g. `5-1-api-and-db-add-period-length-and-onboarding-completed-at.md`) when the story is ready for dev. Match the naming used in `sprint-status.yaml` (e.g. `5-1-api-and-db-add-period-length-and-onboarding-completed-at`).
2. **Update sprint-status.yaml:** When a story file is created, set that story to `ready-for-dev`; when starting work, set to `in-progress`; when done, set to `done`. Set epic to `in-progress` when the first story is started, and to `done` when all its stories are `done`.
3. **Order within a sprint:** Follow “Suggested order” in each sprint when sequencing work; stories without dependency can be parallelized if capacity allows.

---

## Story file naming (for reference)

| Story | Suggested filename (slug) |
|-------|---------------------------|
| 5.1 | `5-1-api-and-db-add-period-length-and-onboarding-completed-at` |
| 5.2 | `5-2-onboarding-collect-period-length-and-set-onboarding-completed-at` |
| 5.3 | `5-3-load-period-length-and-onboarding-completed-at-on-app-load` |
| 5.4 | `5-4-set-your-cycle-start-period-end-period-returning-users` |
| 6.1 | `6-1-phase-logic-use-period-length-menstrual-1-period-length` |
| 6.2 | `6-2-cycle-timeline-component-phases-with-current-highlighted` |
| 6.3 | `6-3-dashboard-show-cycle-timeline` |
| 7.1 | `7-1-fix-pdf-parsing-apple-health-export` |
| 7.2 | `7-2-review-and-edit-parsed-data-before-adding-to-history` |
| 8.1 | `8-1-client-only-cycle-history-store` |
| 8.2 | `8-2-export-cycle-history-backup-new-device` |
| 8.3 | `8-3-import-cycle-history-restore-new-device` |

These slugs are already used in `sprint-status.yaml`.
