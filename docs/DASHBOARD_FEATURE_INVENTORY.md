# Dashboard Feature Inventory

**Application:** https://app.alpha-props.com  
**Primary route:** `/traderdashboard` (Account Overview)  
**Source:** Live authenticated exploration (read-only)  
**Scope:** Dashboard / Account Overview only  
**Status:** Verified findings only — no invented features  

---

## 1. Page identity

| Item | Observed |
|------|----------|
| Authenticated landing | `/traderdashboard` after successful login |
| Page role | Account Overview / trader dashboard home |
| Visual charts | SVG-based charts/metrics (no canvas on Overview in this pass) |
| Stable test ids on page body | Limited; chat control uses `chat-toggle-button` |

### Account state observed during exploration

- Evaluation account shown as **Failed**
- Labels/text observed: `Challenge failed`, `Failed`, `Equity updating live`
- Platform shown as **MT5**
- Challenge type shown as **1-Phase Evaluation** / **1-Step**
- CTA present: **Open terminal**

> Note: This failed/suspended state is useful for negative and disabled-state testing on related modules (especially Trading). It is not treated as a universal default for all users.

---

## 2. Dashboard sections (verified present)

| # | Section | Evidence on page |
|---|---------|------------------|
| 1 | Equity / Balance / Open P&L | `EQUITY (LIVE)`, `FROM START`, `BALANCE`, `OPEN P&L` |
| 2 | Rule headroom | `Rule headroom`, `PROFIT TARGET`, `Daily loss`, `Max drawdown`, `Trading days` |
| 3 | Challenge progress | `Challenge progress`, Evaluation → Funded stages |
| 4 | Daily P&L | `Daily P&L`, last trading-day style chart |
| 5 | Trading calendar | Month calendar grid |
| 6 | Trade stats | `TRADES`, `WIN RATE`, `AVG RR`, win/loss split, `CLOSED TRADES` |
| 7 | Symbols traded | Closed trades per instrument (e.g. EUR/USD, GBP/USD observed) |
| 8 | Trade quality | Profit factor, best/worst trade, average win/loss/hold |
| 9 | Account credentials block | `PLATFORM`, `LOGIN`, `SERVER`, `CHALLENGE`, `ACCOUNT SIZE`, `STARTED` |
| 10 | Status / failed banner area | Failed chips + challenge failed messaging |

### Credentials / copy controls

- Credentials **are displayed** in the Account block.
- **No** copy/clipboard control was found on Overview during exploration (no button/aria/title matching copy/clipboard).

---

## 3. Dashboard chrome (shared authenticated shell)

Observed from Overview and usable across authenticated pages:

### Sidebar

- Start Trading → `/traderdashboard/trading?accountId=...`
- Buy Challenge → `/traderdashboard/checkout`
- Account Overview → `/traderdashboard`
- Trading Terminal → `/traderdashboard/trading?accountId=...`
- Orders → `/traderdashboard/orders`
- Economic Calendar → `/traderdashboard/calendar`
- Payout History → `/traderdashboard/payouts`
- Account Settings → `/traderdashboard/settings`
- Profile → `/traderdashboard/profile`
- Support → `/traderdashboard/support`
- FAQ → `/traderdashboard/faqs`

### Header / overlays

| Control | Observed behavior |
|---------|-------------------|
| Collapse sidebar | Button with aria/title `Collapse sidebar` |
| Account switcher | Opens list of trading accounts (multiple Failed accounts observed) |
| Notifications | Badge/count control; panel shows unread items and “View All Notifications” |
| User menu | Opens profile chip menu (My Profile / Settings / Support / Sign Out — from prior auth exploration) |
| Chat | `data-testid="chat-toggle-button"` |

### Notifications panel (verified content themes)

- Panel title: **Notifications**
- Unread count shown
- Items related to **Account Suspended — Rule Violation** / inactivity messaging
- Action: **View All Notifications**

---

## 4. APIs observed while on Dashboard

| Method | Path pattern | Notes |
|--------|--------------|-------|
| GET | `/auth/me` | Auth/session |
| GET | `/trading-accounts/user/{userId}` | User accounts list |
| GET | `/trading-accounts/{accountId}/summary` | Active account summary |
| GET | `/trading-accounts/analytics` | Analytics/metrics |
| GET | `/notifications/user/{userId}` | Notifications feed |
| GET | `/market-data/prices` | Market prices |

---

## 5. Auth-guard observation (needs dedicated retest)

An unauthenticated visit to `/traderdashboard` did **not** clearly redirect to Sign In within a short wait in one probe.

- Treat as a **candidate** authentication-guard test case.
- Do **not** conclude a security defect until retested with longer wait / network assertions.

---

## 6. Explicitly not confirmed on Dashboard Overview

| Item | Status |
|------|--------|
| Credential “Copy” button | Not found |
| Editable forms on Overview | Not found (read-only metrics page) |
| Payment widgets on Overview | Not found |
| OTP / email verification UI | Not part of Dashboard; OTP work postponed |
| Admin controls | Not found |

---

## 7. Related modules (linked from Dashboard, not fully inventoried here)

These are reachable from Dashboard navigation and are queued for later module exploration:

1. Trading Terminal  
2. Orders  
3. Economic Calendar  
4. Payout History  
5. Account Settings  
6. Profile  
7. Support  
8. FAQ  
9. Buy Challenge / Checkout (browse-only; no payment execution planned without approval)  
