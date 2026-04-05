# Backend Logic — Next Steps Reference

**Source:** Chat with BMad Master, 2026-02-10  
**Context:** whealth-app product brief; logic and sensitive data on client; minimal server.

---

## 1. Where Does the Logic Live?

- **Backend (minimal):** Auth, account, persist only what’s needed for cross-device (e.g. last period date, cycle length). No cycle dates or phase logic on server if we keep “sensitive data on client.”
- **“Backend logic” in practice:** Rules (cycle math, phases, which action to show) live in **shared code that runs in the browser** (or in a small serverless function that doesn’t store raw cycle data). Written once, runs client-side (or thin API).

---

## 2. Cycle Length and Phase Math

**Store per user:**

- **Last period start date** (and optionally cycle start dates from Apple Health export).
- **Typical cycle length** (e.g. 28 days) for prediction when next period isn’t known yet.
- Optionally **typical luteal length** (default ~14 days or “cycle length − 14”).

**Phase model (4-phase):**

| Phase        | Typical day range (28-day) | Role for actions |
|-------------|----------------------------|-------------------|
| Menstrual   | 1–5                        | Rest, iron, gentle movement |
| Follicular  | 6–13                       | Build intensity, strength |
| Ovulatory   | 14–16                      | Peak effort, high intensity |
| Luteal      | 17–28                      | Maintenance, then ease off; more rest, magnesium |

**Current day in cycle:**

- `cycleDay = (today - lastPeriodStart) % cycleLength` (1-based: day 1 = first day of bleed).
- If past `cycleLength` without new period: show “post-typical end” or prompt “Has your period started?” and reset.

**Cycle length** drives: which phase the user is in; when to ask “Has your period started?”

---

## 3. Action Recommendations (One Action per Week)

**Idea:** One concrete line per week (diet + exercise) keyed to **phase**.

**Inputs:** Current phase (or cycle day range); optionally user preferences later.

**Output:** One sentence, e.g. *“This week: add one iron-rich meal and one full rest day.”*

**Implementation options:**

1. **Static rules (MVP):** Map phase → one recommendation per phase. Example: Menstrual → “One iron-rich meal + one rest day”; Follicular → “One strength session + one protein-rich meal”. Config or code (JSON/TS) read by client or tiny serverless.
2. **Slightly richer:** Content table: phase × “diet line” × “exercise line” → one sentence. Still deterministic.
3. **Later:** Variants, A/B tests, personalization → more logic/backend.

**Backend logic for actions in v1** = clear rule set (phase → one action) in one place (client or thin API).

---

## 4. What to Build First

**Backend (minimal API):**

- **Auth:** Sign up / sign in (e.g. email+password or OAuth).
- **User profile:** Save/update `lastPeriodStart`, `cycleLength` (optionally `lutealLength`). No full cycle history on server if privacy-first; client can send “current cycle day” or “phase” when needed, or store encrypted.
- **Sync:** Same user gets same data on another device (load last period + cycle length after login).

**Logic (shared / “backend logic”):**

1. **Cycle math:**  
   - `cycleDay = f(lastPeriodStart, today, cycleLength)`  
   - `phase = g(cycleDay, cycleLength)` (using phase table above).
2. **Action picker:**  
   - `action = recommendations[phase]` (or by week-in-phase).  
   - Return one string: “This week: [diet] + [exercise].”
3. **Apple Health (later):** Parse export (cycle data only), compute cycle length/variability from history, feed same `cycleDay` / `phase` and action logic.

**Order:** Implement cycle length + phase first → then action recommendations (phase→text map) → plug into “One action” screen. Keep logic in one module (e.g. `cycleLogic` + `actionRecommendations`) so it runs client-side and is easy to test; move to small API later if needed.

---

## 5. Summary Table

| Topic                 | Suggestion |
|-----------------------|------------|
| **Cycle length**      | Store and use for phase calculation and “current day in cycle”; optional luteal length. |
| **Phase model**       | Simple 4-phase (menstrual / follicular / ovulatory / luteal) from cycle day + length. |
| **Action recommendations** | Phase → one sentence (diet + exercise); static rules in code/config for MVP. |
| **Backend**           | Auth + persist last period + cycle length (+ sync); no cycle/action logic on server for v1. |

---

**Next:** When ready, define concrete types and function signatures (e.g. `getPhase(cycleDay, cycleLength)`, `getWeeklyAction(phase)`) and minimal API shape for “save/load cycle params” and “get current action” in the chosen stack.
