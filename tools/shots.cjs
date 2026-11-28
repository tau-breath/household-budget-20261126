// 최종 스크린샷: repo/screenshots/ 에 규격(≤256KiB, 긴 변 ≤1280, 짧은 변 ≥360)에 맞춰 저장
// xvfb-run -a node tools/shots.cjs
const { chromium } = require(process.env.PATCHRIGHT || 'patchright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.BASE || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.env.OUT || path.join(__dirname, '..', 'screenshots');

const shots = [
  { file: '1-dashboard.png', route: '/', viewport: { width: 1280, height: 800 } },
  { file: '2-transactions.png', route: '/transactions', viewport: { width: 1280, height: 800 } },
  { file: '3-report.png', route: '/report', viewport: { width: 1280, height: 800 } },
  { file: '4-phone-dashboard.png', route: '/', viewport: { width: 390, height: 844 }, mobile: true }
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  for (const shot of shots) {
    const context = await browser.newContext({
      viewport: shot.viewport,
      deviceScaleFactor: 1,
      isMobile: Boolean(shot.mobile),
      hasTouch: Boolean(shot.mobile)
    });
    const page = await context.newPage();
    await page.goto(`${BASE}/#${shot.route}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 12000 });
    await page.waitForTimeout(250);
    const file = path.join(OUT, shot.file);
    await page.screenshot({ path: file });
    const { size } = fs.statSync(file);
    console.log(`${shot.file} ${shot.viewport.width}x${shot.viewport.height} ${Math.round(size / 1024)}k`);
    if (size > 256 * 1024) console.error(`TOO BIG: ${shot.file}`);
    await context.close();
  }
  const manifest = shots.map((shot) => ({
    file: shot.file,
    path: `#${shot.route}`,
    viewport: shot.viewport,
    note: shot.mobile ? 'phone size' : 'desktop'
  }));
  fs.writeFileSync(path.join(__dirname, '..', 'shots.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log('shots.json written');
  await browser.close();
})();
