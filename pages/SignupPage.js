const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class SignupPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.signUpTab = page.getByRole('button', { name: 'Sign up', exact: true });
    this.createAccountHeading = page.getByRole('heading', {
      name: 'Create account',
      level: 2,
    });

    this.firstNameInput = page.locator('input[name="firstName"]');
    this.lastNameInput = page.locator('input[name="lastName"]');
    this.emailInput = page.locator('input[name="email"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.confirmPasswordInput = page.locator('input[name="confirmPassword"]');
    this.passwordToggleButton = this.passwordInput.locator('xpath=../button');

    this.rulesCheckbox = page.getByTestId('auth-signup-rules');
    this.termsCheckbox = page.getByTestId('auth-signup-terms');
    this.createAccountButton = page.getByRole('button', {
      name: 'Create account',
    });

    this.errorMessage = page.locator('p.text-red-400');
    this.passwordsDoNotMatchError = page.getByText('Passwords do not match', {
      exact: true,
    });
    this.emailAlreadyRegisteredError = page.getByText(
      'Email already registered',
      { exact: true }
    );
  }

  /**
   * Opens the Sign up form on /SignIn (Sign up tab).
   * Reuses the same SPA splash-ready pattern as Login.
   */
  async open() {
    let lastError;

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        if (attempt === 1) {
          await this.goto('/SignIn');
        } else {
          await this.page.reload({ waitUntil: 'commit' });
        }

        // Sign In shell ready signal, then switch to Sign up tab
        await this.page
          .getByTestId('auth-login-email')
          .waitFor({ state: 'visible', timeout: 30_000 });
        await this.dismissCookieBannerIfPresent();
        await this.signUpTab.click();
        await this.firstNameInput.waitFor({ state: 'visible', timeout: 30_000 });
        await expect(this.createAccountHeading).toBeVisible();
        return;
      } catch (error) {
        lastError = error;
        if (attempt === 2) {
          throw lastError;
        }
      }
    }
  }

  async fillFirstName(value) {
    await this.firstNameInput.fill(value);
  }

  async fillLastName(value) {
    await this.lastNameInput.fill(value);
  }

  async fillEmail(value) {
    await this.emailInput.fill(value);
  }

  async fillPassword(value) {
    await this.passwordInput.fill(value);
  }

  async fillConfirmPassword(value) {
    await this.confirmPasswordInput.fill(value);
  }

  async acceptRules() {
    if (!(await this.rulesCheckbox.isChecked())) {
      await this.rulesCheckbox.check();
    }
  }

  async acceptTerms() {
    if (!(await this.termsCheckbox.isChecked())) {
      await this.termsCheckbox.check();
    }
  }

  async uncheckRules() {
    if (await this.rulesCheckbox.isChecked()) {
      await this.rulesCheckbox.uncheck();
    }
  }

  async uncheckTerms() {
    if (await this.termsCheckbox.isChecked()) {
      await this.termsCheckbox.uncheck();
    }
  }

  async acceptAllAgreements() {
    await this.acceptRules();
    await this.acceptTerms();
  }

  async togglePasswordVisibility() {
    await this.passwordToggleButton.click();
  }

  async clickCreateAccount() {
    await this.createAccountButton.click();
  }

  async fillSignupForm({
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
  }) {
    await this.fillFirstName(firstName);
    await this.fillLastName(lastName);
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.fillConfirmPassword(confirmPassword);
  }

  async expectOnSignupForm() {
    await expect(this.page).toHaveURL(/\/SignIn|\/signup/i);
    await expect(this.firstNameInput).toBeVisible();
    await expect(this.createAccountHeading).toBeVisible();
  }

  async expectCreateAccountDisabled() {
    await expect(this.createAccountButton).toBeDisabled();
  }

  async expectCreateAccountEnabled() {
    await expect(this.createAccountButton).toBeEnabled();
  }

  async expectErrorVisible(text) {
    await expect(this.page.getByText(text, { exact: true })).toBeVisible();
  }

  async expectBlockedEmailDomainError(domain) {
    await expect(
      this.page.getByText(
        `Emails from ${domain} are not accepted. Please use a permanent email address.`,
        { exact: true }
      )
    ).toBeVisible();
  }
}

module.exports = { SignupPage };
