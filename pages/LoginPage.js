const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class LoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.emailInput = page.getByTestId('auth-login-email');
    this.passwordInput = page.getByTestId('auth-login-password');
    this.termsCheckbox = page.getByTestId('auth-login-terms');
    this.submitButton = page.getByTestId('auth-login-submit');
    this.rememberMeCheckbox = page.getByRole('checkbox', { name: 'Remember me' });
    this.passwordToggleButton = this.passwordInput.locator('xpath=../button');
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot password?' });
    this.backToHomeLink = page.getByRole('link', { name: '← Back to home' });
    this.signInHeading = page.getByRole('heading', { name: 'Sign in', level: 2 });
    this.invalidCredentialsError = page.getByText('Invalid credentials', { exact: true });
  }

  async open() {
    await this.goto('/SignIn');
    await this.dismissCookieBannerIfPresent();
    await this.waitForVisible(this.emailInput);
    await expect(this.signInHeading).toBeVisible();
  }

  async fillEmail(email) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password) {
    await this.passwordInput.fill(password);
  }

  async acceptTerms() {
    if (!(await this.termsCheckbox.isChecked())) {
      await this.termsCheckbox.check();
    }
  }

  async uncheckTerms() {
    if (await this.termsCheckbox.isChecked()) {
      await this.termsCheckbox.uncheck();
    }
  }

  async setRememberMe(checked) {
    if (checked) {
      await this.rememberMeCheckbox.check();
    } else {
      await this.rememberMeCheckbox.uncheck();
    }
  }

  async togglePasswordVisibility() {
    await this.passwordToggleButton.click();
  }

  async getPasswordInputType() {
    return this.passwordInput.getAttribute('type');
  }

  async clickSignIn() {
    await this.submitButton.click();
  }

  /**
   * Completes the visible Sign In form actions observed on the app.
   * Terms must be accepted or the submit control stays disabled.
   */
  async login(email, password, options = {}) {
    const { rememberMe = true, acceptTerms = true } = options;

    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.setRememberMe(rememberMe);

    if (acceptTerms) {
      await this.acceptTerms();
    } else {
      await this.uncheckTerms();
    }

    await this.clickSignIn();
  }

  async expectInvalidCredentialsError() {
    await expect(this.invalidCredentialsError).toBeVisible();
  }

  async expectOnSignInPage() {
    await expect(this.page).toHaveURL(/\/SignIn/i);
    await expect(this.emailInput).toBeVisible();
  }

  async expectSubmitDisabled() {
    await expect(this.submitButton).toBeDisabled();
  }

  async expectSubmitEnabled() {
    await expect(this.submitButton).toBeEnabled();
  }
}

module.exports = { LoginPage };
