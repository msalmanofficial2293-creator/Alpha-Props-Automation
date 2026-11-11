class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigate using response commit instead of domcontentloaded.
   * Alpha Props is an SPA: the document can stay on a splash/shell while
   * JS hydrates and may re-navigate client-side, which made
   * waitUntil: 'domcontentloaded' intermittently hang or spike.
   * Callers should wait for a page-specific ready locator afterwards.
   */
  async goto(path) {
    await this.page.goto(path, { waitUntil: 'commit' });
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
