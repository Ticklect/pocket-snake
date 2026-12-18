const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const assert = require('node:assert/strict'),
  path = require('path');
const file = pathToFileURL(
  path.resolve(__dirname, process.env.SNAKE_HTML || '../build/Pocket-Snake.html')
).href;
async function run(browser, mobile, fallback) {
  const pg = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 820 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  const issues = [];
  pg.on('pageerror', (e) => issues.push(e.message));
  pg.on('request', (r) => {
    if (r.url() !== file) issues.push(r.url());
  });
  try {
    if (fallback) await pg.addInitScript('globalThis.WebAssembly=undefined;');
    await pg.clock.install({ time: new Date('2026-01-01T12:00:00Z') });
    await pg.clock.pauseAt(new Date('2026-01-01T12:00:02Z'));
    await pg.goto(file);
    assert.equal(
      await pg.evaluate(
        () => typeof WebAssembly !== 'undefined' && engine.memory instanceof WebAssembly.Memory
      ),
      !fallback,
      'Unexpected browser engine'
    );
    const value = (i) => pg.evaluate((i) => engine.get(i), i);
    const phase = () => value(2);
    const press = (k) => pg.keyboard.press(k);
    const click = (sel) => (mobile ? pg.locator(sel).tap() : pg.locator(sel).click());
    const play = (t) => pg.clock.runFor(t);
    assert.equal(await phase(), 0);
    assert.equal(await value(8), 131);
    await click('#field');
    assert.equal(await phase(), 1);
    await play(945);
    assert.equal(await value(4), 1);
    assert.equal(await value(7), 14);
    await click('#action');
    assert.equal(await phase(), 2);
    let frozen = await value(8);
    await play(1000);
    assert.equal(await value(8), frozen);
    await press('Space');
    await play(1200);
    assert.equal(await phase(), 3);
    await click('#action');
    assert.equal(await phase(), 1);
    assert.equal(await value(4), 0);
    await press('ArrowUp');
    await press('a');
    await play(600);
    assert.equal(await value(8), 110);
    await press('r');
    assert.equal(await value(8), 131);
    await click('#down');
    await play(398);
    assert.equal(await value(8), 151);
    await click('#reset');
    assert.equal(await value(8), 131);
    await pg.evaluate(() => window.dispatchEvent(new Event('blur')));
    assert.equal(await phase(), 2);
    await click('#sound');
    assert.equal(await pg.locator('#sound').getAttribute('aria-pressed'), 'false');
    await pg.reload();
    assert.equal(await pg.evaluate(() => localStorage.getItem('rattle.snake.best')), '1');
    assert.equal(await pg.locator('#sound').getAttribute('aria-pressed'), 'false');
    if (mobile) {
      const cdp = await pg.context().newCDPSession(pg);
      const b = await pg.locator('#field').boundingBox();
      const gesture = (type, dy) =>
        cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: dy == null ? [] : [{ x: b.x + b.width / 2, y: b.y + 80 + dy }],
        });
      await gesture('touchStart', 0);
      await gesture('touchMove', -42);
      await gesture('touchEnd');
      await play(430);
      assert.equal(await value(8), 111);
      await pg.setViewportSize({ width: 844, height: 390 });
      await play(35);
      await click('#action');
      assert.equal(await phase(), 2);
    }
    assert.deepEqual(issues, []);
    console.log(
      (mobile ? 'Mobile' : 'Desktop') + ' ' + (fallback ? 'fallback' : 'WebAssembly') + ' OK'
    );
  } finally {
    await pg.close();
  }
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ['--disable-gpu'],
  });
  try {
    const outer = await browser.newPage();
    await outer.setContent(
      '<button id="away">Outside</button><iframe sandbox="allow-scripts" style="width:700px;height:600px" id="preview"></iframe>'
    );
    const html = require('fs').readFileSync(new URL(file), 'utf8');
    await outer.locator('#preview').evaluate((el, text) => (el.srcdoc = text), html);
    const preview = outer.frameLocator('#preview');
    await preview.locator('#action').click();
    await preview.locator('[data-running=true]').waitFor({ timeout: 3000 });
    await outer.locator('#away').click();
    await preview.locator('[data-running=false]').waitFor({ timeout: 3000 });
    assert.match(await preview.locator('#status').textContent(), /Paused/);
    console.log('Embedded focus loss OK');
    await outer.close();
    for (const mobile of [false, true])
      for (const fallback of [false, true]) await run(browser, mobile, fallback);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
