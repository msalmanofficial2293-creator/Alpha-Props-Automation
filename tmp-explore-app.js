require('dotenv').config({ quiet: true });
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

function redact(text) {
  return String(text || '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]')
    .replace(/\b\d{6,}\b/g, '[REDACTED_NUM]');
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
  const report = {
    loginLandingUrl: null,
    navLinks: [],
    pages: [],
    apiSamples: [],
    notes: [],
  };

  page.on('response', async (res) => {
    const url = res.url();
    if (!/api\.alpha-props\.com/.test(url)) return;
    if (/\.(png|jpg|svg|css|js|woff2?)(\?|$)/i.test(url)) return;
    report.apiSamples.push({
      status: res.status(),
      method: res.request().method(),
      path: url.replace('https://api.alpha-props.com', '').split('?')[0],
    });
  });

  // Login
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
  await page.getByRole('link', { name: 'Account Overview' }).waitFor({
    state: 'visible',
    timeout: 30000,
  });
  report.loginLandingUrl = page.url();

  // Collect sidebar / nav anchors
  const nav = await page.evaluate(() => {
    const links = [...document.querySelectorAll('a[href]')].map((a) => ({
      text: (a.innerText || '').replace(/\s+/g, ' ').trim(),
      href: a.getAttribute('href'),
      classes: (a.className || '').toString().slice(0, 120),
    }));
    const buttons = [...document.querySelectorAll('button')]
      .map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 80);
    return {
      links: links.filter((l) => l.href && l.href.startsWith('/')),
      buttons: [...new Set(buttons)].slice(0, 80),
      bodySample: document.body.innerText.slice(0, 2500),
    };
  });
  report.navLinks = nav.links;
  report.topLevelButtons = nav.buttons;
  report.dashboardBodySample = redact(nav.bodySample);

  // Unique internal routes from nav
  const routes = [
    ...new Set(
      nav.links
        .map((l) => l.href.split('?')[0])
        .filter((h) => h.startsWith('/traderdashboard') || h.startsWith('/'))
    ),
  ];

  // Also try common related paths carefully (read-only)
  const extra = [
    '/traderdashboard',
    '/traderdashboard/trading',
    '/traderdashboard/orders',
    '/traderdashboard/calendar',
    '/traderdashboard/payouts',
    '/traderdashboard/settings',
    '/traderdashboard/profile',
    '/traderdashboard/support',
    '/traderdashboard/faqs',
    '/BuyChallenge',
    '/buy-challenge',
    '/pricing',
    '/checkout',
  ];
  for (const r of extra) {
    if (!routes.includes(r)) routes.push(r);
  }

  for (const route of routes) {
    // Skip obvious destructive/payment deep links if any appear later
    if (/pay|checkout|payment|cryptomus/i.test(route) && !/payouts|orders/i.test(route)) {
      report.notes.push(`Skipped potentially transactional route during exploration: ${route}`);
      continue;
    }

    try {
      await page.goto(`https://app.alpha-props.com${route}`, {
        waitUntil: 'commit',
        timeout: 30000,
      });
      await page.locator('body').waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(1500);

      const info = await page.evaluate(() => {
        const text = document.body.innerText || '';
        const headings = [...document.querySelectorAll('h1,h2,h3')]
          .map((h) => (h.innerText || '').replace(/\s+/g, ' ').trim())
          .filter(Boolean)
          .slice(0, 20);
        const buttons = [...document.querySelectorAll('button')]
          .map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim())
          .filter((t) => t && t.length < 60)
          .slice(0, 40);
        const inputs = [...document.querySelectorAll('input,textarea,select')].map((el) => ({
          tag: el.tagName.toLowerCase(),
          type: el.getAttribute('type'),
          name: el.getAttribute('name'),
          testid: el.getAttribute('data-testid'),
          placeholder: el.getAttribute('placeholder'),
        }));
        const tables = document.querySelectorAll('table').length;
        const canvases = document.querySelectorAll('canvas').length;
        const svgs = document.querySelectorAll('svg').length;
        const links = [...document.querySelectorAll('a[href]')]
          .map((a) => ({
            text: (a.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60),
            href: a.getAttribute('href'),
          }))
          .filter((l) => l.href)
          .slice(0, 40);
        const testIds = [...document.querySelectorAll('[data-testid]')].map((e) =>
          e.getAttribute('data-testid')
        );
        return {
          url: location.href,
          title: document.title,
          headings,
          buttons: [...new Set(buttons)],
          inputs,
          tables,
          canvases,
          svgs,
          links,
          testIds: [...new Set(testIds)].slice(0, 50),
          bodySample: text.slice(0, 1800),
          hasLoading: /loading\.\.\./i.test(text),
          hasError: /something went wrong|failed|unavailable|not found|404/i.test(text),
        };
      });

      report.pages.push({
        requestedRoute: route,
        finalUrl: info.url,
        accessible: !/\/SignIn/i.test(info.url),
        headings: info.headings,
        buttons: info.buttons,
        inputs: info.inputs,
        tables: info.tables,
        chartsLikely: info.canvases > 0 || info.svgs > 5,
        canvases: info.canvases,
        testIds: info.testIds,
        keyLinks: info.links.filter((l) => (l.href || '').startsWith('/')).slice(0, 25),
        bodySample: redact(info.bodySample),
        hasLoading: info.hasLoading,
        hasErrorHint: info.hasError,
      });
    } catch (e) {
      report.pages.push({
        requestedRoute: route,
        error: e.message.split('\n')[0],
        accessible: false,
      });
    }
  }

  // Open user menu safely (no sign out yet; inspect items)
  await page.goto('https://app.alpha-props.com/traderdashboard', { waitUntil: 'commit' });
  await page.getByRole('link', { name: 'Account Overview' }).waitFor({
    state: 'visible',
    timeout: 30000,
  });
  const userChip = page.locator('button.shrink-0.cursor-pointer');
  if (await userChip.isVisible().catch(() => false)) {
    await userChip.click();
    await page.waitForTimeout(800);
    report.userMenu = await page.evaluate(() => {
      const panel = [...document.querySelectorAll('div')].find((d) =>
        /Sign Out|My Profile|Settings/i.test(d.innerText || '')
      );
      if (!panel) return null;
      return {
        text: (panel.innerText || '').slice(0, 500),
        actions: [...panel.querySelectorAll('a,button')].map((el) => ({
          tag: el.tagName.toLowerCase(),
          text: (el.innerText || '').replace(/\s+/g, ' ').trim(),
          href: el.getAttribute('href'),
        })),
      };
    });
    if (report.userMenu && report.userMenu.text) {
      report.userMenu.text = redact(report.userMenu.text);
    }
  }

  // Deduplicate API samples
  const seen = new Set();
  report.apiSamples = report.apiSamples
    .filter((a) => {
      const k = `${a.method}:${a.path}:${a.status}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 120);

  const outDir = path.join(process.cwd(), 'test-results');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'app-exploration.json'),
    JSON.stringify(report, null, 2)
  );
  console.log(
    JSON.stringify(
      {
        loginLandingUrl: report.loginLandingUrl,
        pageCount: report.pages.length,
        accessibleCount: report.pages.filter((p) => p.accessible).length,
        navLinkCount: report.navLinks.length,
        apiCount: report.apiSamples.length,
        pagesSummary: report.pages.map((p) => ({
          requestedRoute: p.requestedRoute,
          finalUrl: p.finalUrl,
          accessible: p.accessible,
          headings: p.headings,
          buttons: (p.buttons || []).slice(0, 15),
          inputs: p.inputs,
          tables: p.tables,
          chartsLikely: p.chartsLikely,
          hasLoading: p.hasLoading,
          hasErrorHint: p.hasErrorHint,
          error: p.error || null,
        })),
        userMenu: report.userMenu,
        apiSamples: report.apiSamples,
        notes: report.notes,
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
