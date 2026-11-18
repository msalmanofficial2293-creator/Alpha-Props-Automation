const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

/**
 * Trading Terminal (`/traderdashboard/trading`) — observe-only helpers.
 * Never place orders or click Buy / Sell / New Order to submit trades.
 */
class TradingTerminalPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.tradingTerminalNavLink = page.getByRole('link', {
      name: 'Trading Terminal',
      exact: true,
    });
    this.openTerminalLink = page.getByRole('link', { name: 'Open terminal' });

    // Observed enabled on Active accounts; must be disabled/blocked on Failed fixture
    this.newOrderButton = page.getByRole('button', { name: 'New Order', exact: true });
    this.buyAtButton = page.getByRole('button', { name: /^Buy at /i });
    this.sellAtButton = page.getByRole('button', { name: /^Sell at /i });

    this.tradingDisabledMessaging = page.getByText(
      /trading disabled|cannot (place|open) (an? )?order|orders? (are )?disabled|account (suspended|failed)|challenge failed|trading (is )?blocked|not (allowed|permitted) to trade/i
    );
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/traderdashboard\/trading/i);
  }

  /**
   * Open Trading Terminal from authenticated shell (nav or Overview CTA).
   * Does not place trades.
   */
  async openFromDashboardShell() {
    const openTerminalVisible = await this.openTerminalLink
      .isVisible()
      .catch(() => false);
    if (openTerminalVisible) {
      await this.openTerminalLink.click();
    } else {
      await expect(this.tradingTerminalNavLink).toBeVisible();
      await this.tradingTerminalNavLink.click();
    }
    await this.expectLoaded();
  }

  /**
   * True when primary trade actions are disabled or blocked messaging is shown.
   */
  async isTradingDisabled() {
    await this.expectLoaded();

    const messagingVisible = await this.tradingDisabledMessaging
      .first()
      .isVisible()
      .catch(() => false);
    if (messagingVisible) {
      return true;
    }

    const controls = [this.newOrderButton, this.buyAtButton, this.sellAtButton];
    let sawTradeControl = false;
    let allPresentDisabled = true;

    for (const control of controls) {
      const count = await control.count();
      if (count === 0) {
        continue;
      }
      sawTradeControl = true;
      const first = control.first();
      const disabledAttr = await first.isDisabled().catch(() => false);
      const ariaDisabled = (await first.getAttribute('aria-disabled')) === 'true';
      if (!(disabledAttr || ariaDisabled)) {
        allPresentDisabled = false;
        break;
      }
    }

    return sawTradeControl && allPresentDisabled;
  }

  /**
   * FUN-035: After Failed fixture is confirmed, trading must be disabled.
   * Missing disabled/blocked behavior fails (do not soft-skip).
   * Never clicks Buy / Sell / New Order.
   */
  async expectTradingDisabled() {
    await this.expectLoaded();

    const disabled = await this.isTradingDisabled();
    expect(
      disabled,
      'Trading should be disabled on a Failed evaluation (trade controls disabled or blocked messaging visible)'
    ).toBe(true);
  }
}

module.exports = { TradingTerminalPage };
