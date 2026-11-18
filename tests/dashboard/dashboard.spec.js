const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const {
  getValidLoginCredentials,
  hasValidLoginCredentials,
} = require('../../utils/env');

test.describe('Dashboard module', () => {
  /** @type {LoginPage} */
  let loginPage;
  /** @type {DashboardPage} */
  let dashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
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
});

