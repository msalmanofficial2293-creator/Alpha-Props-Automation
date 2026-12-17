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

    // FUN-030 Account switcher (header control; opens list of trading accounts)
    this.accountSwitcherTrigger = page.getByRole('button', { name: /Account #/i });
    this.accountSwitcherAccountButtons = page.getByRole('button', {
      name: /Account #/i,
    });

    // FUN-034 Passed status (observe-only; verified against live Passed fixture when available)
    this.passedStatusText = page.getByText('Passed', { exact: true });
    this.passedAccountSwitcherTrigger = page.getByRole('button', {
      name: /Account #.*Passed/i,
    });

    // FUN-034 Notifications panel (verified live: badge → heading + View All)
    this.notificationsTrigger = this.accountSwitcherTrigger.locator(
      'xpath=following::button[1]'
    );
    this.notificationsPanelHeading = page.getByRole('heading', {
      name: 'Notifications',
      level: 3,
    });
    this.viewAllNotificationsLink = page.getByRole('link', {
      name: 'View All Notifications',
    });
    // Pass-related in-app notification copy (assert only after Passed fixture is confirmed)
    this.evaluationPassNotification = page.getByText(
      /passed|evaluation pass|profit target (reached|met|hit)|challenge passed/i
    );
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
   * FUN-030: Multiple accounts listing via header account switcher.
   * Excel: own 2+ evaluations → open dashboard → accounts listed separately with data.
   * Opens the switcher read-only (does not select another account / no trading).
   * Asserts 2+ Account # entries each with non-empty listing text (id + metadata).
   * Returns listed count so the spec can skip when fewer than 2 evaluations exist.
   */
  async expectMultipleAccountsListedSeparately() {
    await this.expectLoaded();

    await expect(this.accountSwitcherTrigger).toBeVisible();
    await this.accountSwitcherTrigger.click();

    // Wait until the open list exposes more than the header trigger alone when 2+ exist
    await expect(this.accountSwitcherAccountButtons.first()).toBeVisible();

    const count = await this.accountSwitcherAccountButtons.count();
    if (count >= 2) {
      for (let i = 0; i < count; i += 1) {
        const entry = this.accountSwitcherAccountButtons.nth(i);
        await expect(entry).toBeVisible();
        const label = (await entry.innerText()).replace(/\s+/g, ' ').trim();
        expect(label, 'Account listing should include Account # id').toMatch(
          /Account #/i
        );
        // Platform listing shows size / platform / status text alongside the id
        expect(
          label.length,
          'Account listing should include identifying data beyond the id'
        ).toBeGreaterThan(12);
      }
    }

    await this.page.keyboard.press('Escape').catch(() => {});
    return count;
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

  /**
   * FUN-034 readiness: live UI already shows Passed (header Account # … Passed
   * and/or exact Passed text). Does not invent or force Passed status.
   */
  async hasPassedEvaluationStatusVisible() {
    await this.expectLoaded();

    const switcherLabel = (
      await this.accountSwitcherTrigger.first().innerText().catch(() => '')
    )
      .replace(/\s+/g, ' ')
      .trim();
    if (/\bPassed\b/i.test(switcherLabel)) {
      return true;
    }

    return this.passedStatusText
      .first()
      .isVisible()
      .catch(() => false);
  }

  /**
   * FUN-034 A: Observe-only Passed status + Challenge progress on Overview.
   * Call only after the Passed fixture login and a live Passed check.
   */
  async expectEvaluationPassedStatusVisible() {
    await this.expectLoaded();

    const hasPassed = await this.hasPassedEvaluationStatusVisible();
    expect(
      hasPassed,
      'Passed evaluation status should be visible on the live Overview'
    ).toBe(true);

    const passedSwitcherVisible = await this.passedAccountSwitcherTrigger
      .first()
      .isVisible()
      .catch(() => false);
    if (passedSwitcherVisible) {
      await expect(this.passedAccountSwitcherTrigger.first()).toBeVisible();
    } else {
      await expect(this.passedStatusText.first()).toBeVisible();
    }

    await expect(this.challengeProgressHeading).toBeVisible();
    await expect(this.fundedStageLabel).toBeVisible();
  }

  /**
   * Open header Notifications panel (read-only).
   */
  async openNotificationsPanel() {
    await this.expectLoaded();
    await expect(this.notificationsTrigger).toBeVisible();
    await this.notificationsTrigger.click();
    await expect(this.notificationsPanelHeading).toBeVisible();
    await expect(this.viewAllNotificationsLink).toBeVisible();
  }

  async closeNotificationsPanel() {
    await this.page.keyboard.press('Escape').catch(() => {});
  }

  /**
   * FUN-034 B: Evaluation-pass notification must be present in the open panel.
   * Missing notification fails (do not soft-skip after Passed fixture is confirmed).
   */
  async expectEvaluationPassNotificationVisible() {
    await this.openNotificationsPanel();

    const panelRoot = this.notificationsPanelHeading.locator(
      'xpath=ancestor::*[.//a[normalize-space()="View All Notifications"]][1]'
    );
    const passInPanel = panelRoot.getByText(
      /passed|evaluation pass|profit target (reached|met|hit)|challenge passed/i
    );

    await expect(
      passInPanel.first(),
      'Evaluation-pass notification should be visible in the Notifications panel'
    ).toBeVisible();

    await this.closeNotificationsPanel();
  }

  /**
   * FUN-035 readiness: live UI already shows Failed (header Account # … Failed,
   * Challenge failed, and/or Failed chip). Does not invent or force Failed.
   * Reuses existing Failed locators from Overview inventory.
   */
  async hasFailedEvaluationStatusVisible() {
    await this.expectLoaded();

    const switcherLabel = (
      await this.accountSwitcherTrigger.first().innerText().catch(() => '')
    )
      .replace(/\s+/g, ' ')
      .trim();
    if (/\bFailed\b/i.test(switcherLabel)) {
      return true;
    }

    if (
      await this.challengeFailedStatus.isVisible().catch(() => false)
    ) {
      return true;
    }

    return this.failedStatusChip.isVisible().catch(() => false);
  }

  /**
   * FUN-035 A: Observe-only Failed status on Overview (max-drawdown fail fixture).
   * Reuses challengeFailedStatus / failedStatusChip; does not mutate account state.
   */
  async expectEvaluationFailedStatusVisible() {
    await this.expectLoaded();

    const hasFailed = await this.hasFailedEvaluationStatusVisible();
    expect(
      hasFailed,
      'Failed evaluation status should be visible on the live Overview'
    ).toBe(true);

    const challengeFailedVisible = await this.challengeFailedStatus
      .isVisible()
      .catch(() => false);
    if (challengeFailedVisible) {
      await expect(this.challengeFailedStatus).toBeVisible();
    }

    const failedChipVisible = await this.failedStatusChip
      .isVisible()
      .catch(() => false);
    if (failedChipVisible) {
      await expect(this.failedStatusChip).toBeVisible();
    }

    const switcherLabel = (
      await this.accountSwitcherTrigger.first().innerText().catch(() => '')
    )
      .replace(/\s+/g, ' ')
      .trim();
    if (/\bFailed\b/i.test(switcherLabel)) {
      await expect(this.accountSwitcherTrigger.first()).toBeVisible();
      expect(switcherLabel).toMatch(/\bFailed\b/i);
    }

    await expect(this.maxDrawdownLabel).toBeVisible();
  }

  /**
   * FUN-035 C: Evaluation-fail / rule-violation notification in Notifications panel.
   * Missing notification fails after Failed fixture is confirmed. Email not asserted.
   */
  async expectEvaluationFailNotificationVisible() {
    await this.openNotificationsPanel();

    const panelRoot = this.notificationsPanelHeading.locator(
      'xpath=ancestor::*[.//a[normalize-space()="View All Notifications"]][1]'
    );
    const failInPanel = panelRoot.getByText(
      /failed|challenge failed|max drawdown|drawdown|rule violation|account suspended|evaluation fail/i
    );

    await expect(
      failInPanel.first(),
      'Evaluation-fail notification should be visible in the Notifications panel'
    ).toBeVisible();

    await this.closeNotificationsPanel();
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
