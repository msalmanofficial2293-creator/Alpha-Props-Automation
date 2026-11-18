# Dashboard Test Coverage

**Module:** Account Overview (`/traderdashboard`)  
**Basis:** Live feature inventory + `AlphaProps_Test_Cases.xlsx`  
**Rules:** Only map cases to verified UI/behavior. Do not invent expected results.

---

## 1. Excel cases mapped to Dashboard

| TC ID | Excel scenario | Live fit | Coverage status | Priority |
|-------|----------------|----------|-----------------|----------|
| FUN-028 | Dashboard loads with active account (balance, equity, profit, drawdown, status) | Strong — Equity/Balance/Open P&L + status chips | **Blocked / Pending UI availability** — implemented in `tests/dashboard/dashboard.spec.js` but skipped (`test.skip`) until active-account dashboard data/UI is accessible | Critical |
| FUN-029 | Evaluation progress tracker | Strong — Challenge progress + Rule headroom profit target % | **Covered** — `expectEvaluationProgressTrackerVisible()` (stages + progress % / Target N%; no hardcoded %) | Critical |
| FUN-030 | Multiple accounts listing | Strong — account switcher lists multiple accounts | **Gap** | High |
| FUN-031 | Rule display (drawdown, daily loss, target) | Strong — Rule headroom section | **Covered** — `expectRuleDisplayVisible()` in dashboard suite | Critical |
| FUN-032 | Trade history / statistics | Partial — Overview shows stats; full trade history may live under Orders/Terminal | **Covered (Overview stats)** — `expectTradeStatisticsVisible()` in dashboard suite; full order/trade history deferred | High |
| FUN-033 | Platform credentials display and copy | Partial — Overview shows Platform/Login/Server; **no Password**; **no credential copy** (live re-verified) | **Split** — `FUN-033: Platform credentials display` (runs); `FUN-033: Platform credentials copy` (skipped until Password + copy UX) | High |
| NEG-048 | Access dashboard without login | Candidate — short anon probe inconclusive | **Gap (retest required)** | Critical |
| NEG-049 | Access another user’s account data | Not exercised (safety) | **Plan only / authZ later** | Critical |
| NEG-050 | Failed account actions blocked | Dashboard shows Failed state; action blocking primarily on Trading | **Related gap** | High |

---

## 2. Recommended Dashboard test cases (from verified UI)

### Critical

| ID (proposed) | Type | Scenario | Expected (based on observation) |
|---------------|------|----------|----------------------------------|
| DASH-001 | Functional | Authenticated user opens `/traderdashboard` | Overview loads; key sections visible |
| DASH-002 | Functional | Equity block renders | `EQUITY (LIVE)`, `BALANCE`, `OPEN P&L`, `FROM START` visible |
| DASH-003 | Functional | Rule headroom renders | Profit target, daily loss, max drawdown, trading days visible |
| DASH-004 | Functional | Challenge progress renders | Evaluation / Funded progress UI visible |
| DASH-005 | Functional | Failed account status visible | Failed / Challenge failed messaging visible for failed account |
| DASH-006 | Negative / Auth | Unauthenticated access to `/traderdashboard` | Must retest; expect redirect/guard to Sign In (confirm before locking assertion) |

### High

| ID (proposed) | Type | Scenario | Expected |
|---------------|------|----------|----------|
| DASH-007 | Functional | Trade stats visible | TRADES, WIN RATE, AVG RR, closed trades / win-loss visible |
| DASH-008 | Functional | Trade quality visible | Profit factor and related averages visible |
| DASH-009 | Functional | Account credentials block visible | PLATFORM, LOGIN, SERVER, CHALLENGE, ACCOUNT SIZE, STARTED visible |
| DASH-010 | Functional | Account switcher opens | Multiple accounts listed |
| DASH-011 | Functional | Notifications panel opens | Notifications list/unread content visible; View All available |
| DASH-012 | Navigation | Open terminal from Overview | Navigates to Trading Terminal route |

### Medium

| ID (proposed) | Type | Scenario | Expected |
|---------------|------|----------|----------|
| DASH-013 | Navigation | Sidebar Account Overview active/highlight | Overview route retained |
| DASH-014 | Navigation | Buy Challenge from sidebar | Opens checkout/challenge entry route |
| DASH-015 | UI | Collapse sidebar | Sidebar collapses/expands without breaking Overview |
| DASH-016 | UI | Trading calendar visible | Month grid rendered |
| DASH-017 | UI | Symbols traded visible | Instrument breakdown rendered |
| DASH-018 | API/UI sync | Summary/analytics requests succeed while Overview loads | Key sections populate (no persistent empty shell) |

### Low

| ID (proposed) | Type | Scenario | Expected |
|---------------|------|----------|----------|
| DASH-019 | UI | Chat toggle visible on Overview | Chat control present |
| DASH-020 | Responsive | Overview usable at common desktop widths | No critical overlap of metric sections |

---

## 3. Coverage gaps vs Excel

| Gap | Detail | Action |
|-----|--------|--------|
| FUN-028 blocked | Active-account dashboard data/UI not accessible; test skipped in place | Reactivate FUN-028 when active account is available |
| FUN-033 copy action | Platform/Login/Server shown; Password + credential copy not found (Settings = profile password change; Terminal copy = Copy Trading rule) | Re-enable FUN-033 copy assertions when Password + clipboard controls appear |
| FUN-032 full history | Stats on Overview; order/trade lists elsewhere | Cover stats on Dashboard; history under Orders/Terminal later |
| NEG-048 inconclusive | Anon probe did not clearly hit Sign In quickly | Dedicated auth-guard retest |
| NEG-049 IDOR | Not explored | Separate security/authZ pass with safe fixtures |
| Empty-state Overview | Current user has data/failed state | Need alternate account for empty-state if required |

---

## 4. Out of scope for Dashboard suite

- Placing trades / New Order flows (Trading module; irreversible risk)
- Payment / checkout completion
- Email OTP / Priyo Mail (postponed)
- Changing password or KYC uploads (Settings/Profile modules)
- Modifying Login/Signup completed suites

---

## 5. Suggested automation artifacts (not created yet)

| Artifact | Purpose |
|----------|---------|
| `pages/DashboardPage.js` (extend existing) | Locators/actions for Overview sections |
| `tests/dashboard/dashboard.spec.js` | Dashboard functional/negative/UI tests |
| `fixtures/auth.fixture.js` | Reuse logged-in storage; keep Login specs unchanged |

---

## 6. Current automation baseline

| Area | Status |
|------|--------|
| Login module | Completed (keep unchanged) |
| Signup module (non-OTP) | Completed (keep unchanged) |
| Dashboard module | FUN-028 implemented but **Blocked / Pending UI availability** (skipped until active-account dashboard is accessible); no other Dashboard cases yet |
| Email OTP | Postponed |
