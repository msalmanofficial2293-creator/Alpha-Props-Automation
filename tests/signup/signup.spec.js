const { test, expect } = require('@playwright/test');
const { SignupPage } = require('../../pages/SignupPage');
const { hasValidLoginCredentials, getValidLoginCredentials } = require('../../utils/env');

test.describe('Signup module', () => {
  /** @type {SignupPage} */
  let signupPage;

  test.beforeEach(async ({ page }) => {
    signupPage = new SignupPage(page);
    await signupPage.open();
  });

  test('Signup form requires Rules and Terms before Create account is enabled', async () => {
    await signupPage.expectCreateAccountDisabled();

    await signupPage.fillSignupForm({
      firstName: 'Test',
      lastName: 'User',
      email: 'trader@example.com',
      password: 'Strong@123',
      confirmPassword: 'Strong@123',
    });
    await signupPage.expectCreateAccountDisabled();

    await signupPage.acceptRules();
    await signupPage.expectCreateAccountDisabled();

    await signupPage.acceptTerms();
    await signupPage.expectCreateAccountEnabled();
  });

  test('Password show/hide toggle changes password input type', async () => {
    await signupPage.fillPassword('SamplePass123!');
    await expect(signupPage.passwordInput).toHaveAttribute('type', 'password');

    await signupPage.togglePasswordVisibility();
    await expect(signupPage.passwordInput).toHaveAttribute('type', 'text');

    await signupPage.togglePasswordVisibility();
    await expect(signupPage.passwordInput).toHaveAttribute('type', 'password');
  });

  test('NEG-001: Duplicate email shows Email already registered', async () => {
    test.skip(
      !hasValidLoginCredentials(),
      'Set LOGIN_EMAIL in .env to run NEG-001 with an existing registered email'
    );

    const { email } = getValidLoginCredentials();
    await signupPage.fillSignupForm({
      firstName: 'Test',
      lastName: 'User',
      email,
      password: 'Strong@12345',
      confirmPassword: 'Strong@12345',
    });
    await signupPage.acceptAllAgreements();
    await signupPage.clickCreateAccount();

    await expect(signupPage.emailAlreadyRegisteredError).toBeVisible();
    await signupPage.expectOnSignupForm();
  });

  test('NEG-002: Empty form is blocked by required-field validation', async () => {
    await signupPage.acceptAllAgreements();
    await signupPage.expectCreateAccountEnabled();

    await signupPage.clickCreateAccount();

    await signupPage.expectOnSignupForm();
    await expect(signupPage.firstNameInput).toBeFocused();

    const firstNameValid = await signupPage.firstNameInput.evaluate((el) =>
      el.checkValidity()
    );
    expect(firstNameValid).toBe(false);
  });

  test('NEG-003: Invalid email format is blocked by email validation', async () => {
    await signupPage.fillSignupForm({
      firstName: 'Test',
      lastName: 'User',
      email: 'not-an-email',
      password: 'Strong@123',
      confirmPassword: 'Strong@123',
    });
    await signupPage.acceptAllAgreements();
    await signupPage.clickCreateAccount();

    await signupPage.expectOnSignupForm();
    const emailState = await signupPage.emailInput.evaluate((el) => ({
      valid: el.checkValidity(),
      typeMismatch: el.validity.typeMismatch,
    }));
    expect(emailState.valid).toBe(false);
    expect(emailState.typeMismatch).toBe(true);
  });

  test('NEG-005: Password mismatch shows Passwords do not match', async () => {
    await signupPage.fillSignupForm({
      firstName: 'Test',
      lastName: 'User',
      email: `alpha.props.mismatch.${Date.now()}@gmail.com`,
      password: 'Strong@123',
      confirmPassword: 'Different@123',
    });
    await signupPage.acceptAllAgreements();
    await signupPage.clickCreateAccount();

    await expect(signupPage.passwordsDoNotMatchError).toBeVisible();
    await signupPage.expectOnSignupForm();
  });

  test('NEG-006: Create account stays disabled when agreements are not accepted', async () => {
    await signupPage.fillSignupForm({
      firstName: 'Test',
      lastName: 'User',
      email: `alpha.props.terms.${Date.now()}@gmail.com`,
      password: 'Strong@123',
      confirmPassword: 'Strong@123',
    });

    await signupPage.uncheckRules();
    await signupPage.uncheckTerms();
    await signupPage.expectCreateAccountDisabled();

    await signupPage.acceptRules();
    await signupPage.expectCreateAccountDisabled();

    await signupPage.acceptTerms();
    await signupPage.expectCreateAccountEnabled();
  });

  test('NEG-011: Disposable/blocked email domain is rejected', async () => {
    await signupPage.fillSignupForm({
      firstName: 'Test',
      lastName: 'User',
      email: `temp.${Date.now()}@mailinator.com`,
      password: 'Strong@123',
      confirmPassword: 'Strong@123',
    });
    await signupPage.acceptAllAgreements();
    await signupPage.clickCreateAccount();

    await signupPage.expectBlockedEmailDomainError('mailinator.com');
    await signupPage.expectOnSignupForm();
  });

  test('NEG-010: Leading/trailing spaces in email are trimmed', async () => {
    await signupPage.fillFirstName('Test');
    await signupPage.fillLastName('User');
    await signupPage.fillEmail('  spaced.user@gmail.com  ');
    await signupPage.fillPassword('Strong@123');
    await signupPage.fillConfirmPassword('Strong@123');
    await signupPage.acceptAllAgreements();
    await signupPage.clickCreateAccount();

    // Observed: value is trimmed to a normal email (not left with surrounding spaces)
    await expect(signupPage.emailInput).toHaveValue('spaced.user@gmail.com');
    await signupPage.expectOnSignupForm();
  });

  test('Password rule hints are visible on the Signup form', async () => {
    await signupPage.fillPassword('a');
    await expect(signupPage.page.getByText('8+ characters', { exact: true })).toBeVisible();
    await expect(signupPage.page.getByText('One uppercase', { exact: true })).toBeVisible();
    await expect(signupPage.page.getByText('One number', { exact: true })).toBeVisible();
    await expect(
      signupPage.page.getByText('One special char', { exact: true })
    ).toBeVisible();
  });
});
