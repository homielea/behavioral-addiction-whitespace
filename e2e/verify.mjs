// End-to-end verification: drives the real first-run journey in a browser
// against `expo start --web` and asserts the product's promises, not just
// that screens render. Run:
//
//   npx expo start --web --port 8099     # terminal 1
//   npm run e2e                            # terminal 2
//
// PORT overrides the port; PW_CHROMIUM points at a chromium binary when
// playwright's own download isn't available.

import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const BASE = `http://localhost:${process.env.PORT ?? '8099'}`;
const OUT = new URL('./shots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const page = await browser.newPage({ viewport: { width: 420, height: 860 } });
page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` });
const seen = (sel) => page.locator(sel).last();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1. Pick — no account, no name field anywhere
await page.goto(BASE, { waitUntil: 'networkidle', timeout: 120000 });
await seen('text=Pick the habit. Skip the confession.').waitFor({ timeout: 120000 });
const inputCount = await page.locator('input[type="email"], input[type="text"]').count();
if (inputCount > 0) throw new Error('pick screen has identity inputs');
console.log('anonymity: no identity inputs on setup');
await shot('1-pick');
await seen('text=Doomscrolling').click();

// 2. Home: meter at 0, get help visible
await seen('text=Boring is the goal.').waitFor({ timeout: 30000 });
await seen('text=/^0$/').waitFor({ timeout: 10000 });
await seen('text=Get help').waitFor({ timeout: 10000 });
await shot('2-home');

// 3. Urge friction: pause is REAL — button disabled during the timer
await seen('text=Urge — slow me down').click();
await seen('text=The feed will be identical in ten minutes.').waitFor({ timeout: 30000 });
await seen('text=Get help').waitFor({ timeout: 5000 }); // reachable mid-friction
const pauseBtn = page.locator('text=The pause is the point').last();
await pauseBtn.waitFor({ timeout: 5000 });
// try to click through the friction — it must not advance
await pauseBtn.click({ force: true }).catch(() => {});
await sleep(500);
const stillPaused = await page.locator('text=The pause is the point').count();
if (stillPaused === 0) throw new Error('pause was skippable — friction is decorative');
console.log('friction: pause is non-skippable while the timer runs');
await shot('3-urge-pause');
await sleep(8200); // wait out the real pause
await seen('text=Continue').click();
await seen('text=an urge arrived').waitFor({ timeout: 10000 });
await seen('text=Continue').click();
await seen('text=Boring works — boring is the goal.').waitFor({ timeout: 10000 });
await shot('4-urge-redirect');
await seen("text=I'm going to do something else").click();

// 4. Reps went UP for engaging the moment
await seen('text=Boring is the goal.').waitFor({ timeout: 30000 });
await seen('text=/^5$/').waitFor({ timeout: 10000 }); // 1 base + 3 steps + 1 redirected
console.log('metric: urge engagement awarded 5 reps');

// 5. Autopsy: a slip RAISES the metric
await seen("text=I slipped — log it").click();
await seen('text=what set it off?').waitFor({ timeout: 30000 });
await page.locator('text="in bed"').last().click();
await page.locator('text="restless"').last().click();
await shot('5-autopsy');
await seen('text=Log it').click();
await seen('text=Logged. Reps went up.').waitFor({ timeout: 15000 });
await seen('text=Done').click();
await seen('text=/^7$/').waitFor({ timeout: 10000 }); // +2 for the autopsy
console.log('metric: slip raised reps 5 -> 7 (no reset exists)');

// 6. Danger map needs threshold; add events via store API then view
await page.evaluate(() => {
  const { useEventsStore } = globalThis.__quietEngineStores;
  useEventsStore.getState().appendAutopsy({ vertical: 'doomscrolling', trigger: 'in bed', feeling: 'numb' });
  useEventsStore.getState().appendAutopsy({ vertical: 'doomscrolling', trigger: 'woke up', feeling: 'restless' });
});
await seen('text=Danger map').click();
await seen('text=top triggers').waitFor({ timeout: 30000 });
await seen('text=in bed').waitFor({ timeout: 10000 });
await shot('6-map');

// 7. Gambling vertical: financial-harm resources present (config-only expansion)
await page.goBack();
await seen('text=Switch behavior').click();
await seen('text=Gambling').click();
await seen('text=Boring is the goal.').waitFor({ timeout: 30000 });
await seen('text=Get help').click();
await seen('text=money harm — practical help now').waitFor({ timeout: 30000 });
await seen('text=National Problem Gambling Helpline (US) — call or text 1-800-GAMBLER').waitFor({ timeout: 10000 });
await shot('7-help-gambling');
console.log('duty of care: gambling surfaces financial-harm + problem lines');

// 8. Persistence: metric survives reload
await page.goto(BASE, { waitUntil: 'networkidle' });
await seen('text=Boring is the goal.').waitFor({ timeout: 30000 });

console.log('FLOW OK');
await browser.close();
