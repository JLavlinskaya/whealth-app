---
stepsCompleted: [1, 2, 3, 4, 5, 6]
inputDocuments: ['_bmad-output/brainstorming/brainstorming-session-2026-02-11.md', '_bmad-output/planning-artifacts/product-brief-whealth-app-2026-02-10.md']
date: 2026-02-11
author: JL
---

# Product Brief: whealth-app

<!-- Content derived from brainstorming session 2026-02-11 and product brief 2026-02-10 -->

---

## Executive Summary

**whealth-app** is a tiny web app for women that personalizes diet and exercise guidance based on menstrual cycle phase. The MVP delivers one concrete, doable action per week (diet + exercise in one line) derived from where the user is in her cycle, with a simple cycle view and cycle-based analytics. Input is cycle-only: manual entry (last period start, usual cycle length, and **usual period length**) or uploaded Apple Health export (cycle data only). **First-time users** complete **Onboarding**; returning users use **Set your cycle** (start/end period in real time). Cycle **history is client-only** (export/import for portability). Logic and sensitive data stay on the client; the product is intentionally minimal and private.

---

## Core Vision

### Problem Statement

Women who want to align diet and exercise with their menstrual cycle lack a simple, private tool that gives one clear action per week instead of overwhelming advice or generic trackers. Existing solutions either require heavy logging (workouts, nutrition), don't use cycle phase meaningfully, or aren't focused on a single, actionable output.

### Problem Impact

Without cycle-aware guidance, users either ignore their cycle when planning diet and exercise or juggle multiple apps and mental load. The result is decision fatigue and lower adherence. The pain is strongest for women who already believe in cycle-based habits but have no lightweight way to act on it.

### Why Existing Solutions Fall Short

- **Generic health apps:** Focus on logging and dashboards, not one simple weekly action.
- **Cycle trackers:** Emphasize fertility or period prediction, not diet/exercise recommendations.
- **Nutrition/fitness apps:** Rarely integrate cycle phase; when they do, output is often complex or buried.
- **Privacy:** Many solutions send sensitive cycle data to servers; users want computation on their side.

### Proposed Solution

A minimal web app where the user creates an account and provides cycle data. **First time:** Onboarding collects last period start, usual cycle length, and **usual period length** (or Apple Health export). **Ongoing:** She uses **Set your cycle** to log **start period** and **end period** in real time; period is considered ongoing until she taps "End period," or 10 days, or we use her usual period length when we have enough data. She sees a **cycle timeline** (phases with current phase highlighted), cycle analytics (including from imported data), and **one concrete action per week**. Apple Health import supports **review and edit** of parsed data before adding to history. All logic and sensitive data run on the client; the server stores only what's needed for account and cross-device use. **Cycle history is client-only**; user can export and re-import when changing device or backing up.

### Key Differentiators

- **One signal in, one action out:** Phase in → one concrete weekly action (no logging, no dashboards in MVP).
- **Cycle-only input in v1:** No workout or nutrition logging; optional Apple Health cycle export for richer analytics.
- **Period vs cycle clarity:** **Period** = menstruation (bleed). **Cycle** = full cycle. Period length set once in onboarding; start/end logged in real time in Set your cycle.
- **Privacy-first:** Computation on user end; minimal server data; **no server-side cycle history** (client-only + export/import).
- **Tiny web app:** Single codebase, no app store; fits "solo + AI" and future expansion (e.g. Telegram, iOS later).

---

## Target Users

### Primary Users

**Cycle-aware women** who want to adapt diet and exercise to their menstrual cycle without extra complexity. They may already track their period elsewhere (or in Apple Health) and are looking for a single, actionable recommendation per week rather than more logging or generic advice. Primary persona: someone who believes in cycle-based habits, has limited time, and prefers a small set of clear actions over comprehensive tracking.

### Secondary Users

Not a focus for MVP. Later: partners or coaches could benefit from shared insights; not in scope for v1.

### User Journey

1. **Discovery:** Word of mouth or search for "cycle-based diet exercise" / "period and fitness."
2. **Onboarding (first time):** Sign up → set last period date + usual cycle length + **usual period length** (or upload Apple Health export, cycle data only). On completion, **onboarding_completed_at** is set.
3. **Set your cycle (returning):** Same flow, titled **Set your cycle**; user logs **start period** and **end period** in real time. Period is ongoing until: user taps "End period," or 10 days, or we use usual period length when we have enough data.
4. **Core usage:** Open app → see **cycle timeline** (phases with current highlighted), cycle analytics, and **one action** for the week.
5. **Import (optional):** Upload Apple Health export → **review and edit** parsed period data → confirm → data added to **client-only history**.
6. **Success moment:** User follows the one action and feels it's doable and relevant to her phase.
7. **Long-term:** Weekly check-in becomes routine; cycle analytics (from her data) add optional depth; she can **export** data for backup or new device.

---

## Success Metrics

### User Success

- User completes sign-up and sees her cycle phase and one action within the first session.
- User returns at least once per week to check the current action.
- User can articulate "one thing to do this week" from the product (qualitative validation).
- User can correct imported data before it's added (review-and-edit flow).

### Business Objectives

- MVP validates that "one action per week" from cycle phase is valuable and usable (learning, not revenue, in v1).
- Foundation for future platforms (e.g. Telegram, iOS) and optional premium or partnerships.

### Key Performance Indicators

- **Activation:** % of sign-ups who complete onboarding (last period + cycle length + period length, or export) and see first action.

---

## Core Features

1. **Setup (sign-in + onboarding / Set your cycle)**  
   Create account. **First time (Onboarding):** Collect last period date, usual cycle length, and **usual period length** (or upload Apple Health export, cycle data only). Set **onboarding_completed_at** (or equivalent) when done. **Returning (Set your cycle):** Same flow labeled "Set your cycle"; user logs **start period** and **end period** in real time. Period is "ongoing" until: user taps "End period," or 10 days, or we use usual period length when we have enough data. Data persists for cross-device use; **cycle history is client-only** (export/import for portability).

2. **Cycle view with phases and timeline**  
   Simple view of current position in cycle + phase. **Cycle timeline:** Visual timeline of phases (Menstruation → Follicular → Ovulatory → Luteal) with **current phase highlighted**. Phase logic uses **period length** from onboarding (menstrual = days 1–periodLength; not fixed 1–5). Cycle-based analytics (including from imported Apple Health cycle data).

3. **One action**  
   Single concrete action per week (diet + exercise in one line), driven by phase and content rules.

4. **Apple Health (cycle only)**  
   User can export cycle data from Apple Health and upload. App **parses correctly** (PDF reading fixed). After upload: **review and edit** parsed period data (e.g. list of period dates), then **confirm** before adding to **client-only history**. No workout/nutrition in MVP.

5. **Cycle history (client-only)**  
   History of user cycles (e.g. start/end or start+length per cycle) stored **on the client only**. User can **export** data and **upload** when changing device or backing up. No server-side cycle history.

**Technical constraints (from brainstorming):** Logic and sensitive data on client; minimal server storage; **no server-side cycle history**; optional client-side parsing of Apple Health export; **onboarding_completed_at**-style flag for first-time vs returning; PDF parser fix and review-before-add flow for imports.

### Out of Scope for MVP

- Workout or nutrition logging.
- Live HealthKit / native iOS app.
- Analyzing workout and nutrition from Apple Health (deferred to later phase).
- Telegram bot or other channels.
- Multiple actions per week or complex recommendations.
- Server-side cycle history (decided: client-only + export/import).

### MVP Success Criteria

- User can sign up → set cycle (last period + cycle length + **period length**, or upload cycle export) → see phase (using **period length** in phase logic) and one action.
- First-time flow = **Onboarding**; returning flow = **Set your cycle** (start/end period in real time).
- Dashboard shows **cycle timeline** with phases and current phase highlighted.
- User can upload Apple Health export → **review and edit** parsed data → confirm → data in **client-only history**.
- One-sentence MVP holds: *A tiny web app where a user creates an account and sets last period + usual cycle length + usual period length (or uploads an Apple Health export for cycle data), completes Onboarding once then uses Set your cycle (start/end period) for updates, sees a cycle timeline and phase-based analytics, and gets one concrete action per week (diet + exercise in one line), with logic and sensitive data on the client and cycle history client-only with export/import.*

### Future Vision

- **Post-MVP:** Analyze workout and nutrition from Apple Health; optional Telegram or native iOS; richer cycle analytics and personalization.
- **Longer term:** Deeper cycle-based insights, more channels, possible premium or B2B (e.g. coaches, clinics) built on the same "one action" and privacy-first principles.

---

*Product brief updated from brainstorming session 2026-02-11 and product brief 2026-02-10. Use the Create Product Brief workflow (CB) to refine or extend this document collaboratively.*
