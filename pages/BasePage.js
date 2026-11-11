class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  async goto(path) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async dismissCookieBannerIfPresent() {
    const acceptAll = this.page.getByRole('button', { name: 'Accept all' });
    if (await acceptAll.isVisible().catch(() => false)) {
      await acceptAll.click();
    }
  }

  async waitForVisible(locator) {
    await locator.waitFor({ state: 'visible' });
  }
}

module.exports = { BasePage };
