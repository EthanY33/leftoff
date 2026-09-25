// Renders docs/hero/hero.html to docs/hero.png at 2x (2560x1280).
// Needs Playwright with Chromium: PLAYWRIGHT=<path to a package.json that has it> node docs/hero/render.js
'use strict';
const path = require('path');
const { createRequire } = require('module');

const from = process.env.PLAYWRIGHT || path.join(process.cwd(), 'package.json');
const { chromium } = createRequire(from)('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 2 });
  await page.goto(`file://${path.join(__dirname, 'hero.html').replace(/\\/g, '/')}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(__dirname, '..', 'hero.png') });
  await browser.close();
})();
