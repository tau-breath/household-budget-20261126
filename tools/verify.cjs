// 여울 검증: 렌더·스크린샷·인터랙션·반응형 (patchright)
// cd repo && OUT=/data/home/work/shots xvfb-run -a node tools/verify.cjs
const { chromium } = require(process.env.PATCHRIGHT || 'patchright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.BASE || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.env.OUT || '/data/home/work/shots';
const ROUTES = ['/', '/calendar', '/transactions', '/budget', '/fixed', '/goals', '/report', '/notes', '/settings', '/loans'];
const problems = [];
const note = (msg) => problems.push(msg);

async function settle(page) {
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000 }).catch(() => note('shotReady timeout'));
}

async function open(page, route) {
  await page.goto(`${BASE}/#${route}`, { waitUntil: 'load' });
  await settle(page);
  const error = await page.evaluate(() => {
    const heading = document.querySelector('#app h1')?.textContent ?? '';
    return /펼치지 못|찾을 수 없/.test(heading) ? (document.querySelector('#app p')?.textContent ?? heading) : '';
  });
  if (error) note(`render error on ${route}: ${error}`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const consoleErrors = [];
  await context.addInitScript(() => {
    window.__errs = [];
    window.addEventListener('error', (event) => window.__errs.push(`error: ${event.message}`));
    window.addEventListener('unhandledrejection', (event) => window.__errs.push(`rejection: ${event.reason && event.reason.message ? event.reason.message : event.reason}`));
    const original = console.error.bind(console);
    console.error = (...args) => { window.__errs.push(`console.error: ${args.map((item) => (item && item.message) || String(item)).join(' ')}`); original(...args); };
  });
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
  page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith(BASE) && !url.startsWith('data:') && !url.startsWith('blob:')) note(`external request: ${url}`);
  });

  // 1) 렌더 + 스크린샷
  for (const route of ROUTES) {
    await open(page, route);
    const name = (route === '/' ? 'home' : route.slice(1)) + '.png';
    const file = path.join(OUT, name);
    await page.screenshot({ path: file });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 2) note(`horizontal overflow ${overflow}px on ${route}`);
    const empties = await page.evaluate(() => [...document.querySelectorAll('.empty-state')].filter((el) => el.offsetParent !== null).length);
    if (empties) note(`${empties} empty-state visible on ${route}`);
    const size = Math.round(fs.statSync(file).size / 1024);
    console.log(`shot ${route} -> ${name} ${size}k`);
  }

  // 2) 인터랙션
  await open(page, '/');
  const before = await page.textContent('.hero-amount strong');
  await page.click('.month-control [data-month="-1"]');
  await settle(page);
  const prevMonth = await page.textContent('[data-month-label]');
  if (!prevMonth.includes('10월')) note(`month back failed: ${prevMonth}`);
  await page.click('.month-control [data-month="1"]');
  await settle(page);
  const after = await page.textContent('.hero-amount strong');
  if (before !== after) note(`month restore mismatch ${before} / ${after}`);

  // 달력: 25일 클릭
  await open(page, '/calendar');
  await page.click('.cal-cell[data-day="25"]');
  const detail = await page.textContent('.day-detail h3');
  if (!detail.includes('25일')) note(`calendar detail did not update: ${detail}`);
  if (!/월세/.test(await page.textContent('.day-detail'))) note('calendar detail missing 월세');

  // 거래내역: 빠른 기록 + 삭제 + 되돌리기
  await open(page, '/transactions');
  const countBefore = await page.textContent('.summary-line');
  await page.fill('#quick-form [name=amount]', '5500');
  await page.fill('#quick-form [name=title]', '검증용 커피');
  await page.click('#quick-form button[type=submit]');
  await page.waitForSelector('.toast', { timeout: 4000 }).catch(() => note('quick add toast missing'));
  await open(page, '/transactions');
  const rowsText = await page.textContent('.ledger-body');
  if (!rowsText.includes('검증용 커피')) note('quick add transaction not in list');
  const countAfter = await page.textContent('.summary-line');
  if (countBefore === countAfter) note('quick add did not change summary');
  await page.click('[data-del]');
  await page.waitForTimeout(200);
  const undoButton = await page.$('.toast-action');
  if (!undoButton) note('delete did not offer undo');
  else {
    await undoButton.click();
    await page.waitForTimeout(250);
    const restored = await page.textContent('.ledger-body');
    if (!restored.includes('검증용 커피') && rowsText.includes('검증용 커피')) note('undo did not restore the deleted row');
  }
  await page.evaluate(() => localStorage.removeItem('yeoul-household-v1'));

  // 예산: 입력 변경 → 밴드 갱신
  await open(page, '/budget');
  const firstBudget = page.locator('[data-budget]').first();
  await firstBudget.fill('1000000');
  await page.waitForTimeout(150);
  const summary = await page.textContent('.summary-line');
  if (!/수정 중/.test(summary)) note('budget edit did not mark draft');
  const bandText = await page.textContent('.budget-band');
  if (!bandText.includes('4,430,000')) note('budget band did not recompute living budget');
  await page.evaluate(() => localStorage.removeItem('yeoul-household-v1'));

  // 고정비: 중지 토글 + 추가
  await open(page, '/fixed');
  const stateBefore = await page.textContent('.fixed-table .state-mark');
  await page.click('[data-toggle]');
  await page.waitForTimeout(150);
  const stateAfter = await page.textContent('.fixed-table .state-mark');
  if (stateBefore === stateAfter) note('fixed toggle did not change state');
  const fixedCountBefore = await page.evaluate(() => document.querySelectorAll('.fixed-table tbody tr').length);
  await page.fill('#fixed-form [name=name]', '검증 보험');
  await page.fill('#fixed-form [name=day]', '28');
  await page.fill('#fixed-form [name=amount]', '12000');
  await page.click('#fixed-form button[type=submit]');
  await page.waitForTimeout(200);
  const fixedCountAfter = await page.evaluate(() => document.querySelectorAll('.fixed-table tbody tr').length);
  if (fixedCountAfter !== fixedCountBefore + 1) note(`fixed add did not add a row (${fixedCountBefore} -> ${fixedCountAfter})`);
  await page.evaluate(() => localStorage.removeItem('yeoul-household-v1'));


  // 대출·할부: 추가 상환 계산기 (제출 후 결과 갱신)
  await open(page, '/loans');
  const planBefore = await page.textContent('[data-extra-result]');
  await page.fill('[data-extra-plan] [name=extra]', '200000');
  await page.click('[data-extra-plan] button[type=submit]');
  const planChanged = await page.textContent('[data-extra-result]');
  if (planBefore === planChanged) note('extra plan did not recompute after submit');
  await page.fill('[data-extra-plan] [name=extra]', '100000');
  await page.click('[data-extra-plan] button[type=submit]');
  const planResult = (await page.textContent('[data-extra-result]')).replace(/\s+/g, ' ').trim();
  if (!/개월/.test(planResult) || !/원/.test(planResult)) note(`extra plan result missing figures: ${planResult}`);
  console.log(`extra plan -> ${planResult}`);
  // 저축목표: 납입 + 목표 추가
  await open(page, '/goals');
  const savedBefore = await page.textContent('.goal-figures strong');
  await page.fill('.contribute-form [name=amount]', '10000');
  await page.click('.contribute-form button[type=submit]');
  await page.waitForTimeout(200);
  const savedAfter = await page.textContent('.goal-figures strong');
  if (savedBefore === savedAfter) note(`goal contribution did not change saved (${savedBefore})`);
  const goalCardsBefore = await page.evaluate(() => document.querySelectorAll('.goal-card').length);
  await page.fill('#goal-form [name=name]', '검증 목표');
  await page.fill('#goal-form [name=target]', '500000');
  await page.click('#goal-form button[type=submit]');
  await page.waitForTimeout(200);
  const goalCardsAfter = await page.evaluate(() => document.querySelectorAll('.goal-card').length);
  if (goalCardsAfter !== goalCardsBefore + 1) note('goal add did not add a card');
  await page.evaluate(() => localStorage.removeItem('yeoul-household-v1'));

  // 메모: 추가 + 필터 + 삭제
  await open(page, '/notes');
  const notesBefore = await page.evaluate(() => document.querySelectorAll('.note-item').length);
  await page.fill('#note-form [name=title]', '검증 메모');
  await page.fill('#note-form [name=body]', '검증용 본문입니다.');
  await page.click('#note-form button[type=submit]');
  await page.waitForTimeout(250);
  const notesAfter = await page.evaluate(() => document.querySelectorAll('.note-item').length);
  if (notesAfter !== notesBefore + 1) note(`note add did not add an item (${notesBefore} -> ${notesAfter})`);
  await page.click('.note-filter [data-chip="수리"]');
  await page.waitForTimeout(200);
  const filtered = await page.evaluate(() => document.querySelectorAll('.note-item').length);
  if (filtered === 0 || filtered >= notesAfter) note(`note filter did not narrow the list (${filtered})`);
  await page.evaluate(() => localStorage.removeItem('yeoul-household-v1'));

  // 설정: 테마 + 확정
  await open(page, '/settings');
  await page.click('[data-theme="dark"]');
  await settle(page);
  const theme = await page.getAttribute('html', 'data-theme');
  if (theme !== 'dark') note(`dark theme not applied: ${theme}`);
  await page.click('[data-theme="light"]');
  await settle(page);
  await page.click('#confirm-month');
  await page.waitForTimeout(300);
  const confirmText = await page.textContent('.page-main');
  if (!/확정했습니다/.test(confirmText)) note('month confirm did not mark the month');
  const download = page.waitForEvent('download', { timeout: 4000 }).catch(() => null);
  await page.click('#export-data');
  const gotDownload = await download;
  if (!gotDownload) note('export did not download a file');
  await page.evaluate(() => localStorage.removeItem('yeoul-household-v1'));

  // 3) 모바일
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const mp = await mobile.newPage();
  mp.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(`mobile: ${msg.text()}`); });
  mp.on('pageerror', (err) => consoleErrors.push(`mobile pageerror: ${err.message}`));
  for (const route of ROUTES) {
    await mp.goto(`${BASE}/#${route}`, { waitUntil: 'load' });
    await mp.waitForFunction(() => window.__shotReady === true, { timeout: 10000 }).catch(() => note(`mobile ready timeout ${route}`));
    const file = path.join(OUT, `mobile${route === '/' ? '-home' : route.replace('/', '-')}.png`);
    await mp.screenshot({ path: file });
    const overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 2) note(`mobile horizontal overflow ${overflow}px on ${route}`);
    console.log(`shot mobile ${route} -> ${path.basename(file)} ${Math.round(fs.statSync(file).size / 1024)}k`);
  }
  await mobile.close();

  if (consoleErrors.length) consoleErrors.forEach((e) => note(`console: ${e}`));
  const pageErrors = await page.evaluate(() => window.__errs ?? []);
  pageErrors.forEach((e) => note(`in-page ${e}`));
  console.log(problems.length ? `PROBLEMS (${problems.length}):\n- ${problems.join('\n- ')}` : 'ALL OK — render, interactions, mobile, no console errors');
  await browser.close();
  process.exit(problems.length ? 2 : 0);
})();
