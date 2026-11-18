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

    // FUN-031 Rule headroom (verified on Failed-account Overview; DOM textContent casing)
    this.ruleHeadroomHeading = page.getByRole('heading', {
      name: 'Rule headroom',
      level: 2,
    });
    this.profitTargetLabel = page.getByText('Profit target', { exact: true });
    this.dailyLossLabel = page.getByText('Daily loss', { exact: true });
    // Max drawdown reuses this.maxDrawdownLabel
    this.profitTargetValue = page.getByText(/Target\s+\d+(\.\d+)?%/);
    this.ruleLimitOfValue = page.getByText(/of\s+\d+(\.\d+)?%/);

    // FUN-032 Trade statistics on Overview (verified a11y/DOM textContent on Failed account)
    this.dailyPnlHeading = page.getByRole('heading', { name: 'Daily P&L', level: 2 });
    this.winLossSplitHeading = page.getByRole('heading', {
      name: 'Win / loss split',
      level: 2,
    });
    this.tradeQualityHeading = page.getByRole('heading', {
      name: 'Trade quality',
      level: 2,
    });
    this.symbolsTradedHeading = page.getByRole('heading', {
      name: 'Symbols traded',
      level: 2,
    });
    this.tradesLabel = page.getByText('Trades', { exact: true }).last();
    this.winRateLabel = page.getByText('Win rate', { exact: true });
    this.avgRrLabel = page.getByText('Avg RR', { exact: true });
    this.closedTradesLabel = page.getByText('Closed trades', { exact: true });
    this.profitFactorLabel = page.getByText('Profit factor', { exact: true });
    // DOM textContent (CSS may render as OPEN P&L)
    this.openPnlStatLabel = page.getByText('Open P&L', { exact: true });

    // FUN-033 Platform credentials on Overview Account block (verified live)
    this.accountCredentialsHeading = page.getByRole('heading', {
      name: 'Account',
      level: 2,
    });
    this.platformCredentialLabel = page.getByText('Platform', { exact: true });
    this.loginCredentialLabel = page.getByText('Login', { exact: true });
    this.serverCredentialLabel = page.getByText('Server', { exact: true });
    // Password / copy: re-checked live; Overview currently has neither
    this.passwordCredentialLabel = page.getByText('Password', { exact: true });

    // FUN-029 Challenge / evaluation progress (verified on Overview Challenge progress)
    this.challengeProgressHeading = page.getByRole('heading', {
      name: 'Challenge progress',
      level: 2,
    });
    this.evaluationStageLabel = page.getByText('Evaluation', { exact: true });
    this.fundedStageLabel = page.getByText('Funded', { exact: true });
    this.youAreHereLabel = page.getByText('You are here', { exact: true });
    this.nextStageLabel = page.getByText('Next stage', { exact: true });
    // Profit-target progress % shown in Rule headroom (same Overview / platform data)
    this.profitTargetProgressPercent = page.getByText(/^\d+(\.\d+)?%$/).first();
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

  /**
   * FUN-029: Evaluation progress tracker on Account Overview.
   * Excel: open evaluation → profit target progress % matches platform data.
   * Asserts Challenge progress stages plus a displayed progress % and Target N%
   * from the same Overview (Rule headroom). Does not invent or hardcode percents.
   */
  async expectEvaluationProgressTrackerVisible() {
    await this.expectLoaded();

    await expect(this.challengeProgressHeading).toBeVisible();
    await expect(this.evaluationStageLabel).toBeVisible();
    await expect(this.fundedStageLabel).toBeVisible();
    await expect(this.youAreHereLabel).toBeVisible();
    await expect(this.nextStageLabel).toBeVisible();

    // Platform profit-target progress on the same Overview (Rule headroom)
    await expect(this.profitTargetLabel).toBeVisible();
    await expect(this.profitTargetValue).toBeVisible();
    await expect(this.profitTargetProgressPercent).toBeVisible();
  }

  /**
   * FUN-031: Rule display — drawdown, daily loss, and profit target.
   * Verified visible on Failed-account Overview under Rule headroom.
   * Asserts labels plus displayed percent structures (plan limits), not invented numbers.
   */
  async expectRuleDisplayVisible() {
    await this.expectLoaded();

    await expect(this.ruleHeadroomHeading).toBeVisible();
    await expect(this.profitTargetLabel).toBeVisible();
    await expect(this.dailyLossLabel).toBeVisible();
    await expect(this.maxDrawdownLabel).toBeVisible();

    // Values accompanying the rules (observed: "Target 9%", "of 4.50%", "of 10.00%")
    await expect(this.profitTargetValue).toBeVisible();
    await expect(this.ruleLimitOfValue.first()).toBeVisible();
  }

  /**
   * FUN-032: Trade history / statistics on Account Overview.
   * Asserts verified Overview stats labels (trades, win rate, P&L-related blocks).
   * Does not invent platform-matched dollar/P&L figures.
   */
  async expectTradeStatisticsVisible() {
    await this.expectLoaded();

    await expect(this.tradesLabel).toBeVisible();
    await expect(this.winRateLabel).toBeVisible();
    await expect(this.avgRrLabel).toBeVisible();
    await expect(this.closedTradesLabel).toBeVisible();
    await expect(this.winLossSplitHeading).toBeVisible();

    // P/L-related statistics verified on Overview
    await expect(this.openPnlStatLabel).toBeVisible();
    await expect(this.dailyPnlHeading).toBeVisible();
    await expect(this.tradeQualityHeading).toBeVisible();
    await expect(this.profitFactorLabel).toBeVisible();
    await expect(this.symbolsTradedHeading).toBeVisible();
  }

  /**
   * FUN-033 step 1: Open credentials (Account Overview Account block).
   * Asserts Platform / Login / Server labels and that values are non-empty.
   * Does not hardcode or log credential values.
   */
  async expectPlatformCredentialsDisplayed() {
    await this.expectLoaded();

    await expect(this.accountCredentialsHeading).toBeVisible();
    await expect(this.platformCredentialLabel).toBeVisible();
    await expect(this.loginCredentialLabel).toBeVisible();
    await expect(this.serverCredentialLabel).toBeVisible();

    const platformValue = this.platformCredentialLabel.locator(
      'xpath=following-sibling::p[1]'
    );
    const loginValue = this.loginCredentialLabel.locator(
      'xpath=following-sibling::p[1]'
    );
    const serverValue = this.serverCredentialLabel.locator(
      'xpath=following-sibling::p[1]'
    );

    await expect(platformValue).toBeVisible();
    await expect(loginValue).toBeVisible();
    await expect(serverValue).toBeVisible();

    await expect(platformValue).not.toHaveText(/^\s*$/);
    await expect(loginValue).not.toHaveText(/^\s*$/);
    await expect(serverValue).not.toHaveText(/^\s*$/);
  }

  /**
   * Credential value next to an ap-label (Platform / Login / Server / Password).
   * Returns trimmed text; callers must not log secrets.
   */
  credentialValueLocator(labelText) {
    return this.page
      .getByText(labelText, { exact: true })
      .locator('xpath=following-sibling::p[1]');
  }

  /**
   * Copy control scoped to the row for a credential label (not page-wide Copy Trading icons).
   */
  credentialRowCopyControl(labelText) {
    const row = this.page
      .getByText(labelText, { exact: true })
      .locator('xpath=ancestor::*[self::div or self::li][1]');
    return row.locator(
      'button[aria-label*="copy" i], button[title*="copy" i], [data-testid*="copy" i], button:has(svg.lucide-copy), svg.lucide-copy'
    );
  }

  /**
   * FUN-033 step 2 readiness: Password row plus per-field copy controls for
   * Login, Server, and Password. Live Overview currently fails this check.
   */
  async hasCredentialPasswordAndCopyControls() {
    const passwordVisible = await this.passwordCredentialLabel
      .isVisible()
      .catch(() => false);
    if (!passwordVisible) {
      return false;
    }

    for (const label of ['Login', 'Server', 'Password']) {
      if ((await this.credentialRowCopyControl(label).count()) === 0) {
        return false;
      }
    }
    return true;
  }

  /**
   * Click copy on a credential row and assert clipboard equals the displayed value.
   * Does not log or soft-assert the secret text.
   */
  async copyCredentialAndExpectClipboardMatch(labelText) {
    const valueLocator = this.credentialValueLocator(labelText);
    await expect(valueLocator).toBeVisible();
    const displayed = (await valueLocator.innerText()).trim();
    expect(displayed.length, `${labelText} value should be non-empty`).toBeGreaterThan(0);

    const copyControl = this.credentialRowCopyControl(labelText).first();
    await expect(copyControl).toBeVisible();

    await this.page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await copyControl.click();

    const clipped = await this.page.evaluate(async () => navigator.clipboard.readText());
    expect(
      clipped.trim() === displayed,
      `${labelText} clipboard should match displayed credential`
    ).toBe(true);
  }

  /**
   * Excel FUN-033 step 2: copy login, server, and password; assert clipboard matches UI.
   */
  async expectCredentialCopiesMatchDisplayedValues() {
    await this.copyCredentialAndExpectClipboardMatch('Login');
    await this.copyCredentialAndExpectClipboardMatch('Server');
    await this.copyCredentialAndExpectClipboardMatch('Password');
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
