const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const {
  getValidLoginCredentials,
  hasValidLoginCredentials,
} = require('../../utils/env');

test.describe('Login module', () => {
  /** @type {LoginPage} */
  let loginPage;
  /** @type {DashboardPage} */
  let dashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    await loginPage.open();
  });

  test('FUN-006: Login with valid credentials redirects away from Sign In', async ({
    page,
  }) => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL and LOGIN_PASSWORD in .env to run FUN-006'
    );

    const { email, password } = getValidLoginCredentials();
    await loginPage.login(email, password);

    // Observed live redirect after successful sign-in
    await expect(page).toHaveURL(/\/traderdashboard/i);
    await expect(loginPage.invalidCredentialsError).toHaveCount(0);
  });

  test('FUN-007: Remember me checkbox can be toggled', async () => {
    await expect(loginPage.rememberMeCheckbox).toBeVisible();
    await expect(loginPage.rememberMeCheckbox).toBeChecked();

    await loginPage.setRememberMe(false);
    await expect(loginPage.rememberMeCheckbox).not.toBeChecked();

    await loginPage.setRememberMe(true);
    await expect(loginPage.rememberMeCheckbox).toBeChecked();
  });

  test('FUN-008: Show/hide password toggle changes input type', async () => {
    await loginPage.fillPassword('SamplePass123!');
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');

    await loginPage.togglePasswordVisibility();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');

    await loginPage.togglePasswordVisibility();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });

  test('NEG-012: Wrong password shows Invalid credentials', async () => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL in .env so NEG-012 uses a real registered email with a wrong password'
    );

    const { email } = getValidLoginCredentials();
    await loginPage.login(email, 'WrongPassword!123');
    await loginPage.expectInvalidCredentialsError();
    await loginPage.expectOnSignInPage();
  });

  test('NEG-013: Unregistered email shows Invalid credentials', async () => {
    await loginPage.login(
      'unregistered.user.alpha.props@example.com',
      'AnyPassword!123'
    );
    await loginPage.expectInvalidCredentialsError();
    await loginPage.expectOnSignInPage();
  });

  test('NEG-015: Empty email or password is blocked by required-field validation', async () => {
    await loginPage.acceptTerms();
    await loginPage.expectSubmitEnabled();

    await loginPage.clickSignIn();

    await loginPage.expectOnSignInPage();
    await expect(loginPage.emailInput).toBeFocused();

    const emailValid = await loginPage.emailInput.evaluate(
      (el) => el.checkValidity()
    );
    expect(emailValid).toBe(false);
  });

  test('Login form requires Terms acceptance before Sign in is enabled', async () => {
    await loginPage.expectSubmitDisabled();

    await loginPage.fillEmail('trader@example.com');
    await loginPage.fillPassword('SomePassword!123');
    await loginPage.expectSubmitDisabled();

    await loginPage.acceptTerms();
    await loginPage.expectSubmitEnabled();
  });

  test('Forgot password link navigates to forgot-password page', async ({
    page,
  }) => {
    await loginPage.forgotPasswordLink.click();
    await expect(page).toHaveURL(/\/forgot-password/i);
    await expect(
      page.getByRole('heading', { name: 'Forgot password', level: 2 })
    ).toBeVisible();
  });

  test('FUN-009: Logout ends session and shows Sign In; back does not reopen dashboard', async ({
    page,
  }) => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL and LOGIN_PASSWORD in .env to run FUN-009'
    );

    const { email, password } = getValidLoginCredentials();
    await loginPage.login(email, password);
    await dashboardPage.expectLoaded();

    await dashboardPage.signOut();
    await loginPage.expectOnSignInPage();

    await page.goBack();
    await loginPage.expectOnSignInPage();
    await expect(dashboardPage.accountOverviewLink).toHaveCount(0);
  });

  test('NEG-054: Browser back after logout cannot open protected pages', async ({
    page,
  }) => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL and LOGIN_PASSWORD in .env to run NEG-054'
    );

    const { email, password } = getValidLoginCredentials();
    await loginPage.login(email, password);
    await dashboardPage.expectLoaded();

    await dashboardPage.signOut();
    await loginPage.expectOnSignInPage();

    await page.goBack();
    await loginPage.expectOnSignInPage();

    // Direct protected URL after logout redirects to Sign In (observed)
    await page.goto('/traderdashboard', { waitUntil: 'commit' });
    await loginPage.expectOnSignInPage();
    await expect(dashboardPage.accountOverviewLink).toHaveCount(0);
  });
});
