# Code Review: 9-1-custom-avatar-and-account-drawer-shell

**Story:** 9-1-custom-avatar-and-account-drawer-shell  
**Review date:** 2026-02-12  
**Reviewer:** BMad code-review workflow (adversarial)

---

## Git vs Story

- **Git:** Repository has untracked files only (`??`); no committed changes to diff. Review scope = story File List.
- **Story File List:** All 5 listed files exist and match implementation (AccountDrawer, AccountDrawer.test, HeaderAccount, HeaderAccount.test, layout.tsx). No discrepancy.

---

## Acceptance Criteria Verification

| AC | Requirement | Status | Evidence |
|----|-------------|--------|----------|
| 1 | Custom avatar replaces UserButton; opens drawer on tap | ✅ Implemented | layout.tsx uses HeaderAccount; no UserButton. HeaderAccount.tsx button onClick opens drawer. |
| 2 | Drawer has shell (title "Account") and can list items | ✅ Implemented | AccountDrawer.tsx: h2 "Account", children in scrollable area. |
| 3 | Drawer closes on tap outside or close control | ✅ Implemented | Overlay button onClick=onClose; header close button; Escape in useEffect. |
| 4 | Sign-out available in drawer | ✅ Implemented | HeaderAccount.tsx: Sign out button in drawer children, signOut({ redirectUrl: "/" }). |
| 5 | No full-page account route | ✅ Implemented | No `src/app/(app)/account/` or account route. |

---

## Task Audit

All tasks marked [x] are implemented (avatar, drawer shell, close behavior, Sign out, no account route). No false completions.

---

## Findings (3–10 issues)

### HIGH

- None. All ACs and claimed tasks are implemented.

### MEDIUM

1. **Focus management when drawer opens (a11y)**  
   When the drawer opens, focus is not moved into the dialog. Keyboard/screen-reader users may not know the drawer opened, and Tab can move focus to elements behind the overlay.  
   **Location:** `AccountDrawer.tsx`  
   **Fix:** On open, move focus to the drawer (e.g. close button or first focusable). Optionally trap focus inside the drawer until closed.

2. **Focus return when drawer closes (a11y)**  
   When the drawer closes, focus is not returned to the avatar button. Keyboard users lose focus.  
   **Location:** `HeaderAccount.tsx` (caller of onClose), `AccountDrawer.tsx`  
   **Fix:** Before closing, pass a ref to the avatar button and call `.focus()` in onClose (or use a callback ref from HeaderAccount).

3. **No automated test for “click opens drawer”**  
   Story asks to “test that clicking the avatar opens the drawer and that closing (overlay or button) closes it.” Current tests use `renderToStaticMarkup` only; no click simulation.  
   **Location:** `HeaderAccount.test.tsx`, `AccountDrawer.test.tsx`  
   **Fix:** Add interaction tests (e.g. with Testing Library) that open drawer via avatar click and close via overlay/button, or document as manual-only and add a follow-up task.

### LOW

4. **Redundant close label**  
   Close button has both `<span className="sr-only">Close</span>` and `aria-label="Close"`. Redundant for screen readers.  
   **Location:** `AccountDrawer.tsx` lines 52–56  
   **Fix:** Remove the sr-only span; keep `aria-label="Close"` on the button.

5. **Misleading test name**  
   Third test in HeaderAccount.test.tsx is named “Sign out is present in drawer content” but asserts only `html.toContain("Open account")` (drawer is closed, so “Sign out” is not in DOM).  
   **Location:** `HeaderAccount.test.tsx`  
   **Fix:** Rename to e.g. “renders without error when drawer is closed” or assert something that actually reflects “drawer shell structure” when open.

6. **Defensive signOut check**  
   If `useClerk()` ever returns without `signOut` (e.g. during hydration), clicking Sign out could throw.  
   **Location:** `HeaderAccount.tsx` line 46  
   **Fix:** Use `signOut?.({ redirectUrl: "/" })` or guard before calling.

7. **Body scroll lock cleanup**  
   If the component unmounts without running useEffect cleanup (e.g. error boundary), `document.body.style.overflow` could remain `"hidden"`.  
   **Location:** `AccountDrawer.tsx` useEffect  
   **Fix:** Low risk; optional: use a small hook or try/finally to ensure cleanup.

---

## Summary

- **High:** 0  
- **Medium:** 3 (focus on open, focus return on close, no interaction tests)  
- **Low:** 4 (redundant label, test name, signOut guard, scroll lock)

**Verdict:** Implementation meets all acceptance criteria and task claims. Improvements are mainly accessibility (focus) and test quality; no blocking issues.

---

## Next Steps

1. **Fix automatically** – Apply fixes for MEDIUM and selected LOW (e.g. 4, 5, 6).  
2. **Create action items** – Add “Review Follow-ups (AI)” to the story with checkboxes for each finding.  
3. **Show details** – Deep dive on specific items.

Choose [1], [2], or specify which issue to examine.
