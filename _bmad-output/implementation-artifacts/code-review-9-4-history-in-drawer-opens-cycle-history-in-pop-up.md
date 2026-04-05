# Code Review: 9-4-history-in-drawer-opens-cycle-history-in-pop-up

**Story:** 9-4-history-in-drawer-opens-cycle-history-in-pop-up  
**Review date:** 2026-02-12  
**Reviewer:** BMad code-review workflow (adversarial)

---

## Git vs Story

- **Scope:** Story File List. All listed files exist and match implementation.

---

## Acceptance Criteria Verification

| AC | Requirement | Status | Evidence |
|----|-------------|--------|----------|
| 1 | History in drawer opens pop-up with cycle history from client store | ✅ | "History" button in drawer; CycleHistoryModal uses getCycleHistory(). |
| 2 | History in readable format (list with start/end or dates) | ✅ | formatDate(); "1 Jan 2026 – 5 Jan 2026" or "Started … (ongoing)". |
| 3 | Close pop-up via overlay or close button | ✅ | Overlay button onClick; close button; Escape in useEffect. |
| 4 | No full-page history route; modal only | ✅ | No /history route; CycleHistoryModal only. |
| 5 | No history data sent to server | ✅ | getCycleHistory() client-only. |

---

## Task Audit

All tasks marked [x] are implemented.

---

## Findings

### CRITICAL

- None.

### MEDIUM (fixed during review)

1. **Focus not returned to History button when modal closes**  
   When the user closes the Cycle history modal (overlay or close button), focus was not returned to the "History" trigger. Keyboard/screen-reader users lose focus.  
   **Fix applied:** CycleHistoryModal now accepts optional `returnFocusRef`; cleanup calls `returnFocusRef?.current?.focus()`. HeaderAccount passes `historyButtonRef` so focus returns to the History button on close.  
   **Location:** `CycleHistoryModal.tsx`, `HeaderAccount.tsx`

### LOW

2. **No focus trap inside modal**  
   When the modal is open, Tab could move focus to elements behind the overlay. A full focus trap (keep focus within modal until close) is not implemented. Acceptable for this story; optional enhancement.  
   **Location:** `CycleHistoryModal.tsx`

3. **List key uses index for disambiguation**  
   `key={\`${entry.start}-${i}\`}` is safe when same start appears multiple times. Fine as-is.  
   **Location:** `CycleHistoryModal.tsx`

4. **HeaderAccount tests don't assert "History" in drawer**  
   Drawer content is not in DOM when drawer is closed (AccountDrawer returns null). So static render of HeaderAccount doesn't include "History". Covered by CycleHistoryModal tests.  
   **Location:** `HeaderAccount.test.tsx`

---

## Summary

- **Critical:** 0  
- **Medium:** 1 (fixed: focus return on modal close)  
- **Low:** 3 (documented)

**Verdict:** Implementation meets all ACs. Accessibility fix for focus return applied.

---

## Fixes Applied

- CycleHistoryModal: added optional `returnFocusRef`; cleanup calls it on close.
- HeaderAccount: added `historyButtonRef`, attached to History button; passed to CycleHistoryModal as `returnFocusRef`.
