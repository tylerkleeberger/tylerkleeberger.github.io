const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const portfolioUrl = process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:4173';

async function verifyViewport(browser, viewport, screenshotPath) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const consoleErrors = [];
  const failedRequests = [];

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('requestfailed', (request) => failedRequests.push(`${request.method()} ${request.url()}`));

  await page.goto(portfolioUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(650);
  assert.equal(await page.title(), 'Tyler Kleeberger — Full-Stack Software & AI Engineer');
  assert.equal(await page.locator('h1').count(), 1);
  assert.equal(await page.locator('main').count(), 1);
  assert.equal(await page.locator('nav[aria-label="Primary navigation"]').count(), 1);
  assert.equal(await page.locator('img[src="portrait.jpeg"]').count(), 1);
  assert.match(await page.locator('link[rel="stylesheet"]').getAttribute('href'), /^styles\.css\?v=/);
  assert.equal(await page.locator('a[href="https://github.com/tylerkleeberger/claude-code-engineering-system"]').count(), 1);
  assert.equal(await page.locator('a[href="https://github.com/tylerkleeberger/repo-context-mcp"]').count(), 1);
  assert.equal(await page.locator('a[href="https://github.com/tylerkleeberger/engineering-knowledge-lab"]').count(), 1);

  const visualContract = await page.evaluate(() => {
    const identityMark = document.querySelector('.identity-mark');
    const caseGrid = document.querySelector('.case-grid');
    const caseCard = document.querySelector('.case-card');
    const capabilitySection = document.querySelector('.capability-section');
    const body = document.body;
    return {
      identityBorder: getComputedStyle(identityMark).borderStyle,
      caseGridDisplay: getComputedStyle(caseGrid).display,
      caseCardBorder: getComputedStyle(caseCard).borderStyle,
      capabilityBackground: getComputedStyle(capabilitySection).backgroundColor,
      bodyBackground: getComputedStyle(body).backgroundColor,
    };
  });
  assert.equal(visualContract.identityBorder, 'solid');
  assert.equal(visualContract.caseGridDisplay, 'grid');
  assert.equal(visualContract.caseCardBorder, 'solid');
  assert.notEqual(visualContract.capabilityBackground, visualContract.bodyBackground);

  await page.screenshot({ path: screenshotPath.replace('.png', '-fold.png') });

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(overflow <= 1, `horizontal overflow is ${overflow}px at ${viewport.width}px`);

  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').getAttribute('href'), '#main');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.location.hash === '#main');
  assert.equal(await page.locator(':focus').getAttribute('id'), 'main');

  const smallTargets = await page.locator('a').evaluateAll((links) =>
    links
      .map((link) => ({ label: link.textContent.trim(), rect: link.getBoundingClientRect() }))
      .filter(({ rect }) => rect.width > 0 && rect.height > 0 && (rect.width < 24 || rect.height < 24))
      .map(({ label, rect }) => `${label}: ${Math.round(rect.width)}x${Math.round(rect.height)}`),
  );
  assert.deepEqual(smallTargets, [], `undersized targets: ${smallTargets.join(', ')}`);

  const workLink = page.locator('a[href="#work"]:visible').first();
  await workLink.click();
  await page.waitForFunction(() => window.location.hash === '#work');
  assert.ok(await page.locator('#work h2').isVisible());

  for (const section of await page.locator('main > section').all()) {
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(80);
  }

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('.reveal').evaluateAll((elements) => {
    for (const element of elements) element.classList.add('is-visible');
  });
  await page.screenshot({ path: screenshotPath, fullPage: true });
  assert.deepEqual(consoleErrors, [], `console errors: ${consoleErrors.join('\n')}`);
  assert.deepEqual(failedRequests, [], `failed requests: ${failedRequests.join('\n')}`);
  await context.close();
}

async function verifyReducedMotion(browser) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(portfolioUrl, { waitUntil: 'networkidle' });
  const hidden = await page.locator('.reveal').evaluateAll((elements) =>
    elements.filter((element) => getComputedStyle(element).opacity === '0').length,
  );
  assert.equal(hidden, 0);
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    await verifyViewport(browser, { width: 1440, height: 1000 }, '/tmp/portfolio-desktop.png');
    await verifyViewport(browser, { width: 390, height: 844 }, '/tmp/portfolio-mobile.png');
    await verifyReducedMotion(browser);
    process.stdout.write('Browser smoke checks passed at desktop and mobile viewports.\n');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
