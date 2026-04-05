---
stepsCompleted: [1, 2, 3, 4, 5, 6]
inputDocuments: ['_bmad-output/brainstorming/brainstorming-session-2026-02-09.md']
date: 2026-02-10
author: JL
---

# Product Brief: whealth-app

<!-- Content derived from brainstorming session 2026-02-09 -->

---

## Executive Summary

**whealth-app** is a tiny web app for women that personalizes diet and exercise guidance based on menstrual cycle phase. The MVP delivers one concrete, doable action per week (diet + exercise in one line) derived from where the user is in her cycle, with a simple cycle view and cycle-based analytics. Input is cycle-only: manual entry (last period + usual length) or uploaded Apple Health export (cycle data only). Logic and sensitive data stay on the client; the product is intentionally minimal and private.

---

## Core Vision

### Problem Statement

Women who want to align diet and exercise with their menstrual cycle lack a simple, private tool that gives one clear action per week instead of overwhelming advice or generic trackers. Existing solutions either require heavy logging (workouts, nutrition), don’t use cycle phase meaningfully, or aren’t focused on a single, actionable output.

### Problem Impact

Without cycle-aware guidance, users either ignore their cycle when planning diet and exercise or juggle multiple apps and mental load. The result is decision fatigue and lower adherence. The pain is strongest for women who already believe in cycle-based habits but have no lightweight way to act on it.

### Why Existing Solutions Fall Short

- **Generic health apps:** Focus on logging and dashboards, not one simple weekly action.
- **Cycle trackers:** Emphasize fertility or period prediction, not diet/exercise recommendations.
- **Nutrition/fitness apps:** Rarely integrate cycle phase; when they do, output is often complex or buried.
- **Privacy:** Many solutions send sensitive cycle data to servers; users want computation on their side.

### Proposed Solution

A minimal web app where the user creates an account and provides cycle data (last period + usual length, or Apple Health export for cycle data only). She sees a simple cycle view with phases and cycle analytics (including from imported data), and receives **one concrete action per week** that combines diet and exercise in a single line (e.g. “Add one iron-rich meal and one rest day”). All logic and sensitive data run on the client; the server stores only what’s needed for account and cross-device use.

### Key Differentiators

- **One signal in, one action out:** Phase in → one concrete weekly action (no logging, no dashboards in MVP).
- **Cycle-only input in v1:** No workout or nutrition logging; optional Apple Health cycle export for richer analytics.
- **Privacy-first:** Computation on user end; minimal server data.
- **Tiny web app:** Single codebase, no app store; fits “solo + AI” and future expansion (e.g. Telegram, iOS later).

---

## Target Users

### Primary Users

**Cycle-aware women** who want to adapt diet and exercise to their menstrual cycle without extra complexity. They may already track their period elsewhere (or in Apple Health) and are looking for a single, actionable recommendation per week rather than more logging or generic advice. Primary persona: someone who believes in cycle-based habits, has limited time, and prefers a small set of clear actions over comprehensive tracking.

### Secondary Users

Not a focus for MVP. Later: partners or coaches could benefit from shared insights; not in scope for v1.

### User Journey

1. **Discovery:** Word of mouth or search for “cycle-based diet exercise” / “period and fitness.”
2. **Onboarding:** Sign up → set last period date + usual cycle length (or upload Apple Health export, cycle data only).
3. **Core usage:** Open app → see simple cycle view (current phase) and **one action** for the week.
4. **Success moment:** User follows the one action and feels it’s doable and relevant to her phase.
5. **Long-term:** Weekly check-in becomes routine; cycle analytics (from her data) add optional depth.

---

## Success Metrics

### User Success

- User completes sign-up and sees her cycle phase and one action within the first session.
- User returns at least once per week to check the current action.
- User can articulate “one thing to do this week” from the product (qualitative validation).

### Business Objectives

- MVP validates that “one action per week” from cycle phase is valuable and usable (learning, not revenue, in v1).
- Foundation for future platforms (e.g. Telegram, iOS) and optional premium or partnerships.

### Key Performance Indicators

- **Activation:** % of sign-ups who complete onboarding (last period + length or export) and see first action.
1### Core Features

1. **Setup (sign-in + onboarding)**  
   Create account; collect last period date + usual cycle length **or** upload Apple Health export (cycle data only). Data persists for cross-device use.

2. **Cycle view with phases**  
   Simple view of current position in cycle + phase; cycle-based analytics (including from imported Apple Health cycle data).

3. **One action**  
   Single concrete action per week (diet + exercise in one line), driven by phase and content rules.

4. **Apple Health (cycle only)**  
   User can export cycle data from Apple Health and upload; app parses and uses it for cycle analytics and phase logic (no workout/nutrition in MVP).

**Technical constraints (from brainstorming):** Logic and sensitive data on client; minimal server storage; optional client-side parsing of Apple Health export where possible.

### Out of Scope for MVP

- Workout or nutrition logging.
- Live HealthKit / native iOS app.
- Analyzing workout and nutrition from Apple Health (deferred to later phase).
- Telegram bot or other channels.
- Multiple actions per week or complex recommendations.

### MVP Success Criteria

- User can sign up → set cycle (or upload cycle export) → see phase and one action.
- One-sentence MVP holds: *A tiny web app where a user creates an account and sets last period + usual length (or uploads an Apple Health export for cycle data), sees a simple cycle view with phases (and cycle analytics, including from imported data), and gets one concrete action per week (diet + exercise in one line), with logic and sensitive data on the client.*

### Future Vision

- **Post-MVP:** Analyze workout and nutrition from Apple Health; optional Telegram or native iOS; richer cycle analytics and personalization.
- **Longer term:** Deeper cycle-based insights, more channels, possible premium or B2B (e.g. coaches, clinics) built on the same “one action” and privacy-first principles.

---

*Product brief created from brainstorming session 2026-02-09. Use the Create Product Brief workflow (CB) to refine or extend this document collaboratively.*
