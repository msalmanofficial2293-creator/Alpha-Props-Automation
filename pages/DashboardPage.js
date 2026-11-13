const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class DashboardPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Observed on /traderdashboard after successful login
    this.accountOverviewLink = page.getByRole('link', { name: 'Account Overview' });
    // Header profile chip (unique button.shrink-0.cursor-pointer on dashboard)
    this.userMenuTrigger = page.locator('button.shrink-0.cursor-pointer');
    // Observed label in the profile dropdown
    this.signOutButton = page.getByRole('button', { name: 'Sign Out' });

    // FUN-028 Overview metric labels (verified on live Account Overview)
    this.equityLiveLabel = page.getByText('EQUITY (LIVE)', { exact: true });
    this.balanceLabel = page.getByText('BALANCE', { exact: true });
    this.openPnlLabel = page.getByText('OPEN P&L', { exact: true });
    this.fromStartLabel = page.getByText('FROM START', { exact: true });
    this.maxDrawdownLabel = page.getByText('Max drawdown', { exact: true });
    // Account status messaging observed on Overview for the test evaluation account
    this.challengeFailedStatus = page.getByText('Challenge failed', { exact: true });
    this.failedStatusChip = page.getByText('Failed', { exact: true }).first();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/traderdashboard/i);
    await this.waitForVisible(this.accountOverviewLink);
  }

  /**
   * FUN-028: Balance, equity, profit, drawdown, and status are displayed.
   * Labels only — dollar amounts are live and not asserted as fixed values.
   */
  async expectActiveAccountOverviewVisible() {
    await this.expectLoaded();

    await expect(this.equityLiveLabel).toBeVisible();
    await expect(this.balanceLabel).toBeVisible();
    // Profit: open P&L + change from start (both verified on Overview)
    await expect(this.openPnlLabel).toBeVisible();
    await expect(this.fromStartLabel).toBeVisible();
    await expect(this.maxDrawdownLabel).toBeVisible();

    // Status: Overview shows challenge-failed messaging and Failed chip for this account
    await expect(this.challengeFailedStatus).toBeVisible();
    await expect(this.failedStatusChip).toBeVisible();
  }

  async openUserMenu() {
    await this.userMenuTrigger.click();
    await this.signOutButton.waitFor({ state: 'visible' });
  }

  async signOut() {
    await this.openUserMenu();
    await this.signOutButton.click();
  }
}

module.exports = { DashboardPage };
