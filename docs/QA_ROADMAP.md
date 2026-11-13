# Alpha Props QA Roadmap

**Project workspace:** `D:\Automation Scripts\Alpha-Props`  
**Application:** https://app.alpha-props.com  
**Last updated focus:** FUN-028 implemented but **Blocked / Pending UI availability** (active-account dashboard not accessible)  

---

## 1. Execution priorities (confirmed)

| Order | Workstream | Status |
|------:|------------|--------|
| 1 | **Dashboard exploration + documentation** | Completed (this docs set) |
| 1a | **FUN-028 Dashboard active-account load** | **Blocked / Pending UI availability** — test kept in suite with `test.skip`; reactivate when active-account dashboard data/UI is accessible |
| 2 | Remaining authenticated modules exploration | Pending |
| 3 | Email OTP / Priyo Mail automation | **Postponed until further notice** |

### Hard constraints

- Do **not** modify completed Login or Signup automation.
- Do **not** create OTP-related scripts while postponed.
- Do **not** invent features, locators, or expected results.
- Do **not** execute real trades, payments, or irreversible actions without explicit approval.
- Do **not** commit/push unless requested.

---

## 2. Completed so far

| Area | Outcome |
|------|---------|
| Login automation | Implemented & passing (local/CI previously) |
| Signup automation (non-OTP negatives/UI) | Implemented & passing |
| Dashboard live exploration | Completed |
| Dashboard docs | `DASHBOARD_FEATURE_INVENTORY.md`, `DASHBOARD_TEST_COVERAGE.md` |
| FUN-028 automation | Implemented in `tests/dashboard/dashboard.spec.js`; **skipped** — Blocked / Pending UI availability |

---

## 3. Phase plan

### Phase A — Dashboard (next implementation candidate)

1. Approve Dashboard inventory/coverage docs.  
2. **FUN-028** — implemented; currently **Blocked / Pending UI availability** (skipped). Do not delete; reactivate when active-account dashboard is available.  
3. Do not implement FUN-029 / FUN-031 / other Dashboard cases until FUN-028 is unblocked or explicitly approved.  
4. Retest unauthenticated `/traderdashboard` guard (NEG-048 candidate).  
5. Defer credential copy until a copy control is verified.

### Phase B — Remaining authenticated modules (exploration then docs then automation)

Explore one module at a time (read-only first):

1. Trading Terminal (assert blocked/disabled behavior on failed account; **no live order placement**)  
2. Orders  
3. Economic Calendar  
4. Payouts (empty/disabled states; no real payout request unless approved)  
5. Account Settings  
6. Profile / KYC uploads (safe validation only)  
7. Support ticket form (safe validation; avoid spam)  
8. FAQ  
9. Buy Challenge / Checkout browse-only (stop before payment)  
10. Notifications “View All” destination (if distinct page)

For each module: inventory → Excel mapping → coverage gaps → POM/spec proposal → wait for approval → implement.

### Phase C — Email OTP (postponed)

- Keep paused.
- Resume only after explicit instruction.
- Requires inbox that successfully receives Alpha Props OTP (`/auth/register/request-otp`).

---

## 4. Proposed future folder structure (target)

Keep existing Login/Signup; add modules only after approval:

```text
docs/
  DASHBOARD_FEATURE_INVENTORY.md
  DASHBOARD_TEST_COVERAGE.md
  QA_ROADMAP.md
  (future module inventories...)

pages/
  BasePage.js
  LoginPage.js                 # unchanged
  SignupPage.js                # unchanged
  DashboardPage.js             # extend
  TradingTerminalPage.js       # future
  OrdersPage.js                # future
  CalendarPage.js              # future
  PayoutsPage.js               # future
  SettingsPage.js              # future
  ProfilePage.js               # future
  SupportPage.js               # future
  FaqPage.js                   # future
  BuyChallengePage.js          # future (browse-only)

tests/
  login/                       # unchanged
  signup/                      # unchanged (no OTP yet)
  dashboard/                   # next
  trading/                     # future
  orders/                      # future
  calendar/                    # future
  payouts/                     # future
  settings/                    # future
  profile/                     # future
  support/                     # future
  faq/                         # future
  buy-challenge/               # future

fixtures/
  auth.fixture.js              # future shared logged-in state
```

---

## 5. Priority model for upcoming automation

| Priority | Meaning | Examples |
|----------|---------|----------|
| Critical | Core money/risk/auth visibility | Dashboard metrics, auth guard, failed-state honesty |
| High | Major trader workflows (safe subset) | Account switcher, notifications open, settings validations |
| Medium | Supporting UX/navigation | Calendar, FAQ search, sidebar collapse |
| Low | Polish / rare paths | Cosmetic responsive checks |

---

## 6. Safety rules for all future work

- Prefer failed-account protections when probing Trading.  
- Checkout/Buy Challenge: UI browse + validation only until payment sandbox is approved.  
- No credential logging; keep secrets in `.env` (gitignored).  
- Save approved artifacts under this workspace only.

---

## 7. Immediate next ask

Await approval to either:

1. **Implement Dashboard automation** from the coverage doc, or  
2. **Explore the next module** (recommended: Trading Terminal read-only / blocked-state inventory).  
