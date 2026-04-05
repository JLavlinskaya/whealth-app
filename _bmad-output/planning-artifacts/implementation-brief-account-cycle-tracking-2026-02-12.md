# Implementation Brief: Account Drawer & Cycle Tracking

**Source:** Brainstorming session 2026-02-12  
**Status:** Approved for implementation

---

## 1. Summary

- Add an **account drawer** (slide-over) opened by tapping the **avatar** in the app header.
- Move **Backup & restore** and **Import from Apple Health** from the dashboard into the account drawer.
- Add account drawer items: **History** (pop-up), **Delete all data**, **Sign out**, **Delete account**.
- Rename onboarding to **Cycle tracking**: route `/onboarding` → `/cycle-tracking`, nav label **Cycle tracking**.
- Make **onboarding step 2 of registration**: Sign up → redirect to Cycle tracking page (same single-page form).

---

## 2. Account Drawer

| Decision | Choice |
|----------|--------|
| **Where account lives** | Drawer / slide-over (not a full-page route). |
| **How user opens it** | Tap **avatar** (top-right). Replace or wrap Clerk’s `UserButton` with a **custom avatar** that opens the drawer. |
| **Contents** | Backup & restore, Import from Apple Health, History, Delete all data, Sign out, Delete account. |

**History:** Opens cycle history in a **pop-up** (modal), not a full page.

**Delete all data:** Clears **client-side history only** (no cycle params in DB). Show confirmation before delete.

**Delete account:** New feature; requires Clerk and/or backend when implemented. Show confirmation; can be “coming soon” or hidden until backend is ready.

---

## 3. Cycle Tracking (ex-Onboarding)

| Decision | Choice |
|----------|--------|
| **Route** | `/cycle-tracking` (migrate from `/onboarding`). Update middleware and all links. |
| **Nav label** | **Cycle tracking** (label only; protection logic unchanged). |
| **Registration** | Onboarding = **step 2 of registration**: (1) Sign up, (2) redirect to Cycle tracking page with form. |
| **Form** | **Single page**: last period start, cycle length, period length, one “Save and continue” (keep current form). |
| **Returning users** | Same page linked as “Cycle tracking” in nav; they open it to update cycle (existing “Set your cycle” / start–end period behavior). |

---

## 4. Implementation Order

1. **Account drawer** — Custom avatar opens drawer (replace/wrap `UserButton`).
2. **Move Backup & restore** — From dashboard into account drawer.
3. **Move Import from Apple Health** — From dashboard into account drawer.
4. **History** — Add to drawer; opens cycle history in a **pop-up** (modal).
5. **Delete all data** — Add to drawer; confirmation; scope = client-side history only.
6. **Sign out** — Add to drawer (or keep in drawer header if already present).
7. **Delete account** — Add to drawer; confirmation; implement when Clerk/backend supports it.
8. **Route & label** — `/onboarding` → `/cycle-tracking`; nav label “Cycle tracking”; update middleware and layout.
9. **Registration flow** — After sign-up, redirect to `/cycle-tracking` so new users see the form as step 2.
10. **Delete all data scope** — Implement to clear only client-side history (no API/DB cycle params).

---

## 5. Constraints (Locked)

- **C1** — Auth remains Clerk; multi-step = sign up then redirect to Cycle tracking.
- **C2** — Custom avatar: replace/wrap `UserButton` so avatar tap opens account drawer.
- **C3** — Nav: only label changes to “Cycle tracking”; route becomes `/cycle-tracking` (see C7).
- **C4** — “Delete all data” = client-side history only.
- **C5** — Cycle history stays client-side; Backup & restore and Import stay client-side.
- **C6** — Delete account needs Clerk/backend; defer or stub until ready.
- **C7** — Route is **`/cycle-tracking`**; protect it and link to it like current `/onboarding`.

---

## 6. Out of Scope for This Brief

- Changing form fields or adding steps to the Cycle tracking form (stays single-page, current fields).
- Server-side cycle history.
- Delete account backend/Clerk integration (in scope as drawer item + confirmation; backend when ready).

---

## 7. Reference

- Brainstorming session: `_bmad-output/brainstorming/brainstorming-session-2026-02-12.md`
- Current app layout: `src/app/(app)/layout.tsx` (nav, `UserButton`)
- Current onboarding: `src/app/(app)/onboarding/page.tsx`
- Dashboard (Backup & restore, Import): `src/app/(app)/dashboard/page.tsx`
