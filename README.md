# Trader Dashboard – Playwright Automation Framework

End-to-end test automation framework for a prop-trading web platform's **trader dashboard**, built with **Playwright (JavaScript)** using the Page Object Model and CI on GitHub Actions.

> Note: Target application details are intentionally kept generic. No credentials or customer data are stored in this repository.

---

## Highlights

- Page Object Model (`pages/`) for reusable, maintainable locators and actions
- Environment-based configuration via `.env` (no secrets in code)
- CI pipeline with GitHub Actions (`.github/workflows/playwright.yml`)
- HTML test reports generated on every run
- Documentation of the app's features and test coverage (`docs/`)

---

## Tech Stack

| Area | Tool |
| --- | --- |
| Test framework | Playwright Test |
| Language | JavaScript (Node.js) |
| Pattern | Page Object Model |
| CI/CD | GitHub Actions |
| Reporting | Playwright HTML report |

---

## Project Structure

```
.
├── .github/workflows/   # CI pipeline (playwright.yml)
├── docs/                # Feature inventory, test coverage, QA roadmap
├── pages/               # Page objects (e.g. DashboardPage.js)
├── tests/               # Test specs
├── utils/               # Helpers and shared utilities
├── .env.example         # Template for environment variables
├── playwright.config.js # Playwright configuration
└── package.json
```

---

## Test Coverage

| Area | Examples of what is verified | Status |
| --- | --- | --- |
| Authentication | Login, invalid credentials, session handling | TODO: update |
| Dashboard / Account overview | Page loads, account switcher, key widgets | TODO: update |
| Sidebar navigation | All menu items open the correct page | TODO: update |
| Orders | Orders page loads and displays data | TODO: update |
| Payout history | Payout page loads and displays data | TODO: update |
| Account settings and profile | Form fields, validation messages | TODO: update |
| Checkout (safe checks only) | UI and validation, no real payments | TODO: update |

Detailed documentation:
- [`docs/DASHBOARD_FEATURE_INVENTORY.md`](docs/DASHBOARD_FEATURE_INVENTORY.md) – observed features and behavior
- [`docs/DASHBOARD_TEST_COVERAGE.md`](docs/DASHBOARD_TEST_COVERAGE.md) – what is covered and what is not
- [`docs/QA_ROADMAP.md`](docs/QA_ROADMAP.md) – planned next steps

---

## Getting Started

### Prerequisites
- Node.js 18 or newer
- npm

### Installation

```bash
git clone https://github.com/msalmanofficial2293-creator/Alpha-Props-Automation.git
cd Alpha-Props-Automation
npm install
npx playwright install
```

### Configuration

Copy the example file and fill in your own test values:

```bash
cp .env.example .env
```

Never commit your real `.env` file.

---

## Running Tests

```bash
# Run all tests
npx playwright test

# Run a single file
npx playwright test tests/<file-name>.spec.js

# Run in headed mode (see the browser)
npx playwright test --headed

# Open the HTML report
npx playwright show-report
```

---

## Continuous Integration

Tests run automatically on GitHub Actions using `.github/workflows/playwright.yml`.
Sensitive values are stored in GitHub Secrets, not in the repository.

---

## Roadmap

- Add API tests for key dashboard endpoints
- Expand coverage for orders and payout flows
- Add cross-browser runs in CI
- Upload HTML report as a CI artifact

---

## Author

**Muhammad Salman** – Software Quality Assurance Engineer

- Portfolio: https://msalman-sqa.vercel.app
- LinkedIn: https://www.linkedin.com/in/msalman-sqa

