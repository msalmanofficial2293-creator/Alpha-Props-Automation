require('dotenv').config({ quiet: true });
const { chromium } = require('@playwright/test');

function redact(t) {
  return String(t || '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]')
    .replace(/\b\d{10,}\b/g, '[REDACTED_NUM]');
}

(async () => {
  const email = process.env.LOGIN_EMAIL;
  const password = process.env.LOGIN_PASSWORD;
  if (!email || !password) {
    console.log(JSON.stringify({ error: 'LOGIN_EMAIL/LOGIN_PASSWORD missing' }));
    process.exit(1);
  }

  const browser = await chromium.launch({
    headless: true,
    args: process.env.CI ? ['--disable-dev-shm-usage'] : [],
  });
  const page = await (await browser.newContext()).newPage();

  await page.goto('https://app.alpha-props.com/SignIn', { waitUntil: 'commit' });
  await page.getByTestId('auth-login-email').waitFor({ state: 'visible', timeout: 30000 });
  const accept = page.getByRole('button', { name: 'Accept all' });
  if (await accept.isVisible().catch(() => false)) await accept.click();
  await page.getByTestId('auth-login-email').fill(email);
  await page.getByTestId('auth-login-password').fill(password);
  const terms = page.getByTestId('auth-login-terms');
  if (!(await terms.isChecked())) await terms.check();
  await page.getByTestId('auth-login-submit').click();
  await page.waitForURL(/traderdashboard/i, { timeout: 30000 });

  // Read-only visit to checkout (no Continue/Pay clicks beyond first view)
  await page.goto('https://app.alpha-props.com/traderdashboard/checkout', {
    waitUntil: 'commit',
  });
  await page.locator('body').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(3500);
  const checkout = await page.evaluate(() => ({
    url: location.href,
    headings: [...document.querySelectorAll('h1,h2,h3')].map((h) =>
      (h.innerText || '').replace(/\s+/g, ' ').trim()
    ),
    buttons: [...document.querySelectorAll('button')]
      .map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 80)
      .slice(0, 40),
    inputs: [...document.querySelectorAll('input,select,textarea')].map((el) => ({
      tag: el.tagName.toLowerCase(),
      type: el.type || null,
      name: el.name || null,
      placeholder: el.placeholder || null,
    })),
    body: document.body.innerText.slice(0, 2500),
  }));

  // Notifications panel open (button labeled with count earlier)
  await page.goto('https://app.alpha-props.com/traderdashboard', { waitUntil: 'commit' });
  await page.getByRole('link', { name: 'Account Overview' }).waitFor({
    state: 'visible',
    timeout: 30000,
  });
  // Close any leftover overlays before interacting with header chrome
  await page.keyboard.press('Escape').catch(() => {});
  const notifBtn = page.locator('button.relative.shrink-0').filter({ hasText: /^\d+$/ }).first();
  let notifications = null;
  if (await notifBtn.isVisible().catch(() => false)) {
    await notifBtn.click({ force: true, timeout: 10000 });
    await page.waitForTimeout(1000);
    notifications = await page.evaluate(() => {
      const panels = [...document.querySelectorAll('div')].filter((d) => {
        const s = getComputedStyle(d);
        const r = d.getBoundingClientRect();
        return (
          (s.position === 'absolute' || s.position === 'fixed') &&
          r.width > 180 &&
          r.height > 80 &&
          /notification|no new|mark as read/i.test(d.innerText || '')
        );
      });
      const p = panels[0];
      return p
        ? {
            text: p.innerText.slice(0, 800),
            buttons: [...p.querySelectorAll('button,a')].map((el) =>
              (el.innerText || '').replace(/\s+/g, ' ').trim()
            ),
          }
        : { text: document.body.innerText.slice(0, 500), buttons: [] };
    });
    await page.keyboard.press('Escape').catch(() => {});
  }

  // Orders with longer wait
  await page.goto('https://app.alpha-props.com/traderdashboard/orders', {
    waitUntil: 'commit',
  });
  await page.locator('body').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(4000);
  const orders = await page.evaluate(() => ({
    url: location.href,
    headings: [...document.querySelectorAll('h1,h2,h3')].map((h) =>
      (h.innerText || '').replace(/\s+/g, ' ').trim()
    ),
    body: document.body.innerText.slice(0, 2000),
    buttons: [...document.querySelectorAll('button')]
      .map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 60)
      .slice(0, 30),
  }));

  // Account switcher open
  await page.goto('https://app.alpha-props.com/traderdashboard', { waitUntil: 'commit' });
  await page.getByRole('link', { name: 'Account Overview' }).waitFor({
    state: 'visible',
    timeout: 30000,
  });
  await page.keyboard.press('Escape').catch(() => {});
  const acctBtn = page.locator('button').filter({ hasText: 'Account #' }).first();
  let accounts = null;
  if (await acctBtn.isVisible().catch(() => false)) {
    await acctBtn.click({ force: true, timeout: 10000 });
    await page.waitForTimeout(1000);
    accounts = await page.evaluate(() => ({
      bodySnippet: document.body.innerText.slice(0, 1200),
      buttons: [...document.querySelectorAll('button')]
        .map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim())
        .filter((t) => /Account #|Failed|Passed|Active|MT5|1-Step|2-Step/i.test(t))
        .slice(0, 30),
    }));
  }

  console.log(
    JSON.stringify(
      {
        checkout: {
          ...checkout,
          body: redact(checkout.body),
        },
        notifications: notifications
          ? { ...notifications, text: redact(notifications.text) }
          : null,
        orders: { ...orders, body: redact(orders.body) },
        accounts: accounts
          ? { ...accounts, bodySnippet: redact(accounts.bodySnippet) }
          : null,
      },
      null,
      2
    )
  );
  await browser.close();
})().catch((e) => {
  console.error('ERR', e.message);
  process.exit(1);
});
