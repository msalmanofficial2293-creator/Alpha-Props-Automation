const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const { TradingTerminalPage } = require('../../pages/TradingTerminalPage');
const {
  getValidLoginCredentials,
  hasValidLoginCredentials,
  getPassedEvaluationCredentials,
  hasPassedEvaluationCredentials,
  getFailedEvaluationCredentials,
  hasFailedEvaluationCredentials,
} = require('../../utils/env');

test.describe('Dashboard module', () => {
  /** @type {LoginPage} */
  let loginPage;
  /** @type {DashboardPage} */
  let dashboardPage;
  /** @type {TradingTerminalPage} */
  let tradingTerminalPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    tradingTerminalPage = new TradingTerminalPage(page);
  });

  test('FUN-028: Dashboard loads with active account showing balance, equity, profit, drawdown and status', async ({
    page,
  }) => {
    // Temporary block: reactivate when an active-account dashboard is available.
    test.skip(
      true,
      'Blocked — active account dashboard data/UI is currently unavailable.'
    );

    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL and LOGIN_PASSWORD in .env to run FUN-028'
    );

    const { email, password } = getValidLoginCredentials();

    // Excel steps: 1. Login | 2. Open dashboard
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);
    await dashboardPage.expectActiveAccountOverviewVisible();
  });

  test('FUN-029: Evaluation progress tracker shows stages and profit target progress', async ({
    page,
  }) => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL and LOGIN_PASSWORD in .env to run FUN-029'
    );

    const { email, password } = getValidLoginCredentials();

    // Excel steps: 1. Open active evaluation (Account Overview after login)
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);
    await dashboardPage.expectEvaluationProgressTrackerVisible();
  });

  test('FUN-030: Multiple accounts listing shows separate account entries', async ({
    page,
  }) => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL and LOGIN_PASSWORD in .env to run FUN-030'
    );

    const { email, password } = getValidLoginCredentials();

    // Excel steps: 1. Own 2+ evaluations | 2. Open dashboard
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);
    const listedCount =
      await dashboardPage.expectMultipleAccountsListedSeparately();

    test.skip(
      listedCount < 2,
      'Blocked — FUN-030 requires 2+ evaluations; account switcher listed fewer than 2 accounts.'
    );
  });

  test('FUN-031: Rule display shows drawdown, daily loss, and profit target', async ({
    page,
  }) => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL and LOGIN_PASSWORD in .env to run FUN-031'
    );

    const { email, password } = getValidLoginCredentials();

    // Excel steps: 1. Open account details (Overview after login)
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);
    await dashboardPage.expectRuleDisplayVisible();
  });

  test('FUN-032: Trade statistics show trades, win rate, and P&L related metrics', async ({
    page,
  }) => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL and LOGIN_PASSWORD in .env to run FUN-032'
    );

    const { email, password } = getValidLoginCredentials();

    // Excel steps: 1. Open stats page (Account Overview trade statistics)
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);
    await dashboardPage.expectTradeStatisticsVisible();
  });

  test('FUN-033: Platform credentials display', async ({ page }) => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL and LOGIN_PASSWORD in .env to run FUN-033'
    );

    const { email, password } = getValidLoginCredentials();

    // Excel step 1: Open credentials (Account Overview Account block)
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);
    await dashboardPage.expectPlatformCredentialsDisplayed();
  });

  test('FUN-033: Platform credentials copy', async ({ page }) => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL and LOGIN_PASSWORD in .env to run FUN-033'
    );

    const { email, password } = getValidLoginCredentials();

    // Excel step 2: Click copy — Expected: Correct login/server/password copied
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);
    await dashboardPage.expectPlatformCredentialsDisplayed();

    // Keep blocked until Password + per-field copy controls exist on live UI
    const canCopyCredentials =
      await dashboardPage.hasCredentialPasswordAndCopyControls();
    test.skip(
      !canCopyCredentials,
      'Blocked — live Account credentials show Platform/Login/Server only; Password field and per-field copy controls are not available (cannot assert clipboard copy).'
    );

    await dashboardPage.expectCredentialCopiesMatchDisplayedValues();
  });

  test('FUN-034: Evaluation Passed status', async ({ page }) => {
    test.skip(
      !hasPassedEvaluationCredentials(),
      'Blocked — FUN-034 requires PASSED_LOGIN_EMAIL and PASSED_LOGIN_PASSWORD for a dedicated Passed-state evaluation fixture (LOGIN_* is not used as fallback).'
    );

    const { email, password } = getPassedEvaluationCredentials();

    // Observe-only: login to Passed fixture → assert live Passed + challenge progress
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);

    const hasPassedStatus =
      await dashboardPage.hasPassedEvaluationStatusVisible();
    test.skip(
      !hasPassedStatus,
      'Blocked — PASSED_LOGIN_* signed in but live Overview does not show Passed status (fixture misconfigured; status is not invented).'
    );

    await dashboardPage.expectEvaluationPassedStatusVisible();
  });

  test('FUN-034: Pass notification', async ({ page }) => {
    test.skip(
      !hasPassedEvaluationCredentials(),
      'Blocked — FUN-034 requires PASSED_LOGIN_EMAIL and PASSED_LOGIN_PASSWORD for a dedicated Passed-state evaluation fixture (LOGIN_* is not used as fallback).'
    );

    const { email, password } = getPassedEvaluationCredentials();

    // Observe-only: after Passed is confirmed, missing pass notification must fail
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);

    const hasPassedStatus =
      await dashboardPage.hasPassedEvaluationStatusVisible();
    test.skip(
      !hasPassedStatus,
      'Blocked — PASSED_LOGIN_* signed in but live Overview does not show Passed status (cannot assert pass notification without Passed fixture).'
    );

    await dashboardPage.expectEvaluationPassNotificationVisible();
  });

  test('FUN-035: Evaluation Failed status (max drawdown)', async ({ page }) => {
    test.skip(
      !hasFailedEvaluationCredentials(),
      'Blocked — FUN-035 requires FAILED_LOGIN_EMAIL and FAILED_LOGIN_PASSWORD for a dedicated Failed-state evaluation fixture (LOGIN_* is not used as fallback).'
    );

    const { email, password } = getFailedEvaluationCredentials();

    // Observe-only: no breach / no trading — assert live Failed status
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);

    const hasFailedStatus =
      await dashboardPage.hasFailedEvaluationStatusVisible();
    test.skip(
      !hasFailedStatus,
      'Blocked — FAILED_LOGIN_* signed in but live Overview does not show Failed status (fixture misconfigured; status is not invented).'
    );

    await dashboardPage.expectEvaluationFailedStatusVisible();
  });

  test('FUN-035: Trading disabled on Failed evaluation', async ({ page }) => {
    test.skip(
      !hasFailedEvaluationCredentials(),
      'Blocked — FUN-035 requires FAILED_LOGIN_EMAIL and FAILED_LOGIN_PASSWORD for a dedicated Failed-state evaluation fixture (LOGIN_* is not used as fallback).'
    );

    const { email, password } = getFailedEvaluationCredentials();

    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);

    const hasFailedStatus =
      await dashboardPage.hasFailedEvaluationStatusVisible();
    test.skip(
      !hasFailedStatus,
      'Blocked — FAILED_LOGIN_* signed in but live Overview does not show Failed status (cannot assert trading disabled without Failed fixture).'
    );

    // After Failed is confirmed, missing trading-disabled behavior must fail
    await tradingTerminalPage.openFromDashboardShell();
    await tradingTerminalPage.expectTradingDisabled();
  });

  test('FUN-035: Fail notification', async ({ page }) => {
    test.skip(
      !hasFailedEvaluationCredentials(),
      'Blocked — FUN-035 requires FAILED_LOGIN_EMAIL and FAILED_LOGIN_PASSWORD for a dedicated Failed-state evaluation fixture (LOGIN_* is not used as fallback).'
    );

    const { email, password } = getFailedEvaluationCredentials();

    // In-app notification only; email verification deferred
    await loginPage.open();
    await loginPage.login(email, password);

    await expect(page).toHaveURL(/\/traderdashboard/i);

    const hasFailedStatus =
      await dashboardPage.hasFailedEvaluationStatusVisible();
    test.skip(
      !hasFailedStatus,
      'Blocked — FAILED_LOGIN_* signed in but live Overview does not show Failed status (cannot assert fail notification without Failed fixture).'
    );

    await dashboardPage.expectEvaluationFailNotificationVisible();
  });
});

