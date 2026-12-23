const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const CSP = JSON.parse(fs.readFileSync(path.join(__dirname, '../../vercel.json'), 'utf8')).headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value;

// Serve every page with the PRODUCTION security policy, so a card or font that the live site
// would block fails here first. Also collects console errors.
async function strict(page) {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route(/\/(index\.html|audit\.html)?(\?.*)?$/, async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': CSP } }); });
  return errors;
}
// Plays to the verdict. pick(n) chooses the option index per question.
async function play(page, pick = () => 0, started) {
  if (!started) await page.locator('[data-action="aud-start"]').click();
  let interrupts = 0;
  for (let n = 1; n <= 12; n++) {
    await expect(page.locator('.aud-top span')).toHaveText(`${n} / 12`);
    await page.locator('.aud-opt').nth(pick(n)).click();
    const carry = page.locator('[data-action="aud-carry"]');
    await expect(page.locator('[data-action="aud-carry"], .aud-verdict, .aud-print').or(page.locator('.aud-top span', { hasText: `${n + 1} / 12` })).first()).toBeVisible();
    if (await carry.count()) { interrupts++; await carry.click(); }
  }
  await expect(page.locator('.aud-verdict')).toBeVisible();
  return interrupts;
}

test('full audit → verdict with every section, under the production CSP, with no console errors', async ({ page }) => {
  const errors = await strict(page);
  await page.goto('/?page=audit');
  await page.locator('#aud-name').fill('Tola');
  await play(page);
  await expect(page.locator('.aud-verdict h1')).toBeFocused();
  if (await page.locator('.aud-case-file:not([open])').count()) await page.locator('.aud-case-file summary').click();
  for (const t of ['Evidence', 'The contradiction', 'How the court counted', 'In your defence', '2027 warning']) await expect(page.getByRole('heading', { name: t })).toBeVisible();
  await expect(page.locator('.aud-receipt ol li')).toHaveCount(3);
  await expect(page.locator('.aud-vs blockquote')).toHaveCount(2);
  await expect(page.locator('.aud-case')).toContainText('Tola');
  expect(errors).toEqual([]);
});

test('sharing: X composer link, both card sizes, image download, editable caption', async ({ page }) => {
  const errors = await strict(page);
  await page.addInitScript(() => { try { delete Navigator.prototype.share; delete Navigator.prototype.canShare; } catch (_) { /* n/a */ } });
  await page.goto('/?page=audit'); await play(page, (n) => n % 3);
  await page.locator('[data-action="aud-share"][data-to="x"]').click();
  const img = page.locator('.ws-preview img'), post = page.locator('[data-ws="post"]');
  await expect(img).toBeVisible();
  expect(await img.evaluate((i) => [i.naturalWidth, i.naturalHeight])).toEqual([1600, 900]);
  const u = new URL(await post.getAttribute('href'));
  expect(u.origin + u.pathname).toBe('https://x.com/intent/tweet');
  expect(u.searchParams.get('text')).toContain('#2026CharacterAudit');
  expect(u.searchParams.get('url')).toMatch(/\/audit\.html$/);
  await page.locator('#ws-cap').fill('My own words');
  await expect(post).toHaveAttribute('href', /My\+own\+words/);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('[data-ws="save"]').click()]);
  expect(dl.suggestedFilename()).toBe('character-audit-2026-x.png');
  expect(fs.statSync(await dl.path()).size).toBeLessThan(5 * 1024 * 1024); // X image limit
  await page.locator('[data-ws="wa"]').click();
  await expect.poll(() => img.evaluate((i) => i.naturalHeight)).toBe(1920);
  await expect(post).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
  await page.keyboard.press('Escape');
  await expect(page.locator('.ws-sheet')).toHaveCount(0);
  await expect(page.locator('[data-action="aud-share"][data-to="x"]')).toBeFocused();
  expect(errors).toEqual([]);
});

test('native share passes the image file and caption when the phone supports it', async ({ page }) => {
  await page.addInitScript(() => { Navigator.prototype.canShare = () => true; Navigator.prototype.share = async (d) => { window.__shared = { name: d.files[0].name, type: d.files[0].type, text: d.text }; }; });
  await page.goto('/?page=audit'); await play(page);
  await page.locator('[data-action="aud-share"]').click();
  await page.locator('[data-ws="wa"]').click(); await expect(page.locator('[data-ws="share"]')).toHaveText('Share image to WhatsApp'); await expect(page.locator('[data-ws="share"]')).toBeEnabled();
  await page.locator('[data-ws="share"]').click();
  await expect.poll(() => page.evaluate(() => window.__shared)).toMatchObject({ name: 'character-audit-2026-status.png', type: 'image/png' });
  expect(await page.evaluate(() => window.__shared.text)).toContain('audit.html');
});

test('witness invite: rival shown, comparison after playing; nothing about the player reaches a server', async ({ page, browser }) => {
  await page.goto('/?page=audit'); await page.locator('#aud-name').fill('Tola'); await play(page);
  const mine = await page.locator('.aud-verdict h1').innerText();
  await page.locator('[data-action="aud-challenge"]').click();
  await expect(page.locator('.ws-hint')).toContainText('does not contain your answers');
  const text = new URL(await page.locator('[data-ws="wa"]').getAttribute('href')).searchParams.get('text');
  const link = text.split('\n').pop(); expect(link).toMatch(/\/audit\.html#vs=[\w-]+$/);
  const ctx = await browser.newContext(), friend = await ctx.newPage(), urls = [];
  friend.on('request', (r) => urls.push(r.url() + (r.postData() || '')));
  await friend.goto(link);
  await expect(friend).toHaveURL(/\?page=audit#vs=/);
  await expect(friend.locator('.aud-rival')).toContainText(mine);
  await play(friend, () => 2);
  await expect(friend.locator('.aud-compare h2')).toHaveText('You vs Tola');
  const token = link.split('#vs=')[1];
  expect(urls.filter((u) => !u.startsWith('data:') && u.split('#')[0].includes(token))).toEqual([]);
  // links shared from the first version (?vs=) still open, and are moved behind the #
  await friend.goto('/?page=audit&vs=' + token);
  await expect(friend).toHaveURL(/\?page=audit#vs=/);
  await ctx.close();
});

// Every one of the 30 verdicts, with a long nickname, at two small phone sizes (split in three to stay quick).
for (const part of [0, 1, 2]) test(`RESULT SCREEN: verdict, invitation and both share buttons fit the first screen on small phones (${part + 1}/3)`, async ({ page }) => {
  const E = require('../../audit-engine.js'), P = require('../../audit-pack-2026.js'), { play: sim } = require('../../scripts/audit-balance.js');
  const runs = {}; for (let i = 0; Object.keys(runs).length < P.archetypes.length; i++) { const r = sim(i); runs[E.verdict(P, r).id] = r; }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/privacy.html');
  for (const { id } of P.archetypes.filter((_, i) => i % 3 === part)) {
    await page.evaluate((v) => localStorage.setItem('wv_audit_run', v), JSON.stringify({ ...runs[id], name: 'Oluwadamilola of Abuja' }));
    await page.goto('/?page=audit');
    for (const [width, height] of [[360, 640], [390, 664]]) {
      await page.setViewportSize({ width, height });
      const m = await page.evaluate(() => { const y = (s) => document.querySelector(s).getBoundingClientRect(); return { nav: y('.bottom-nav').top, top: y('.aud-verdict h1').top, last: y('[data-action="aud-share"]').bottom, over: document.documentElement.scrollWidth - innerWidth }; });
      expect(m.top, id).toBeGreaterThan(60);
      expect(m.last, `${id} at ${width}x${height}`).toBeLessThanOrEqual(m.nav);
      expect(m.over, id).toBeLessThanOrEqual(1);
    }
  }
});

test('nothing is locked behind sharing: case file, next game and appeal are all open; appeal leaves the verdict alone', async ({ page }) => {
  await page.goto('/?page=audit&case=7'); await play(page, (n) => n % 4);
  const title = await page.locator('.aud-verdict h1').innerText(), charge = await page.locator('.aud-charge').innerText();
  await expect(page.locator('.aud-because')).toContainText('We suggest this because of Q');
  await page.locator('[data-action="aud-appeal"]').click();
  for (let i = 1; i <= 3; i++) { await expect(page.locator('.aud-top span')).toHaveText(`${i} / 3`); await page.locator('.aud-opt').first().click(); }
  await expect(page.locator('.aud-order b')).toBeVisible();
  await page.locator('[data-action="aud-tofile"]').click();
  await expect(page.locator('.aud-verdict h1')).toHaveText(title); await expect(page.locator('.aud-charge')).toHaveText(charge);
  await page.reload(); await expect(page.locator('.aud-appeal')).toContainText('2027 community order');
});

// Opens a finished audit, points its suggestion at game g, and taps it.
async function suggest(page, g) {
  const run = require('../../scripts/audit-balance.js').play(77);
  await page.goto('/privacy.html'); await page.evaluate((v) => localStorage.setItem('wv_audit_run', v), JSON.stringify(run));
  await page.goto('/?page=audit');
  const b = page.locator('[data-action="aud-play"]'); await b.evaluate((n, v) => { n.dataset.game = v; }, g); await b.click();
}
for (const g of ['create', 'create-custom', 'sim']) test(`suggestion opens ${g}`, async ({ page }) => {
  await suggest(page, g); await expect(page).toHaveURL(new RegExp(`page=${g}$`)); await expect(page.locator('main h1')).toBeVisible();
});
test('suggestion opens each Survive scenario, and never skips past a saved game', async ({ page }) => {
  for (const [g, t] of [['hustle', 'Hustle'], ['campus', 'Campus'], ['payday', 'Payday']]) { await suggest(page, 'survive:' + g); await expect(page.locator('main')).toContainText(t); await expect(page.locator('[data-action="surv-start"]')).toBeVisible(); }
  await page.locator('[data-action="surv-start"]').click(); await page.locator('[data-action="surv-endday"]').click();
  await suggest(page, 'survive:hustle'); await expect(page.locator('[data-action="surv-resume"]')).toBeVisible();
});
test('suggestion opens each of the five Assume Their Life roles', async ({ page }) => {
  for (const [r, t] of [['founder', 'Zero to One'], ['ceo', 'Corner Office'], ['billionaire', 'Paper & Power'], ['political', 'The Mandate'], ['afrobeats', 'Breakout Year']]) { await suggest(page, 'atl:' + r); await expect(page.locator('main h1')).toContainText(t); }
});

test('playing, sharing and moving to another game sends no data anywhere', async ({ page }) => {
  const out = []; page.on('request', (r) => { const u = new URL(r.url()); if (r.method() !== 'GET' || (u.protocol !== 'data:' && u.protocol !== 'blob:' && u.host !== '127.0.0.1:8080')) out.push(r.method() + ' ' + r.url()); });
  await page.goto('/?page=audit'); await page.locator('#aud-name').fill('Tola'); await page.locator('#aud-faith').check(); await play(page, () => 1);
  await page.locator('[data-action="aud-share"]').click(); await expect(page.locator('.ws-preview img')).toBeVisible(); await page.keyboard.press('Escape');
  await page.locator('[data-action="aud-challenge"]').click(); await page.keyboard.press('Escape');
  await page.locator('[data-action="aud-play"]').click(); expect(out).toEqual([]);
});

test('faith question is off by default and appears only when switched on', async ({ page }) => {
  await page.goto('/?page=audit'); await expect(page.locator('#aud-faith')).not.toBeChecked(); await page.locator('#aud-faith').check();
  await page.locator('[data-action="aud-start"]').click(); let seen = 0;
  for (let n = 1; n <= 12; n++) { await expect(page.locator('.aud-top span')).toHaveText(`${n} / 12`); if (/Private, not scored/.test(await page.locator('.aud-topic').innerText())) seen++; await page.locator('.aud-opt').last().click(); await expect(page.locator('.aud-top span', { hasText: `${n} / 12` })).toHaveCount(0); if (await page.locator('[data-action="aud-carry"]').count()) await page.locator('[data-action="aud-carry"]').click(); }
  expect(seen).toBe(1); await expect(page.locator('.aud-verdict')).toBeVisible();
});

test('a file saved by the first version is closed politely, not crashed on', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wv_audit_run', JSON.stringify({ v: 1, seed: 5, answers: [{ q: 'claim', o: 0 }], name: 'Tola' })));
  await page.goto('/?page=audit'); await expect(page.locator('.aud-rival')).toContainText('new questions'); await expect(page.locator('[data-action="aud-start"]')).toBeVisible();
});

test('refresh mid-audit resumes; changing the last answer works; verdict survives reload', async ({ page }) => {
  await page.goto('/?page=audit'); await page.locator('[data-action="aud-start"]').click();
  await page.locator('.aud-opt').nth(3).click();
  await expect(page.locator('.aud-top span')).toHaveText('2 / 12');
  await page.reload();
  await page.locator('[data-action="aud-continue"]').click();
  await expect(page.locator('.aud-top span')).toHaveText('2 / 12');
  await page.locator('[data-action="aud-undo"]').click();
  await expect(page.locator('.aud-top span')).toHaveText('1 / 12');
  await play(page, () => 1, true);
  const title = await page.locator('.aud-verdict h1').innerText();
  await page.reload();
  await expect(page.locator('.aud-verdict h1')).toHaveText(title);
});

test('damaged challenge link never blocks play', async ({ page }) => {
  await page.goto('/?page=audit&vs=%3Cscript%3E');
  await expect(page.locator('.aud-rival')).toContainText('damaged');
  await expect(page.locator('[data-action="aud-start"]')).toBeVisible();
});

test('contradicting yourself triggers a live interruption', async ({ page }) => {
  // Claim to be generous, then always take the first answer that marks you stingy.
  await page.goto('/?page=audit'); await page.locator('[data-action="aud-start"]').click();
  let seen = false;
  for (let i = 0; i < 12 && !seen; i++) {
    const texts = await page.locator('.aud-opt span').allInnerTexts();
    const idx = Math.max(0, texts.findIndex((t) => /things are tight|joined the search|went to the toilet/.test(t)));
    const label = await page.locator('.aud-top span').innerText();
    await page.locator('.aud-opt').nth(idx).click();
    await expect(page.locator('.aud-top span', { hasText: label })).toHaveCount(0);
    seen = await page.locator('.aud-objection').count() > 0;
  }
  expect(seen).toBe(true);
  await expect(page.locator('.aud-vs blockquote').first()).toContainText('generous one');
});

test('small phone: no sideways scroll, and all options fit without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/?page=audit');
  const go = await page.locator('[data-action="aud-start"]').boundingBox(), nav = await page.locator('.bottom-nav').boundingBox();
  expect(go.y + go.height, 'start button is above the bottom bar').toBeLessThanOrEqual(nav.y);
  await page.locator('[data-action="aud-start"]').click();
  await expect(page.locator('.aud-opt')).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  const last = await page.locator('.aud-opt').last().boundingBox();
  expect(last.y + last.height).toBeLessThanOrEqual(740);
  for (const b of await page.locator('.aud-opt').all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(48);
});

test('reduced motion: no animation and no printing delay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?page=audit');
  expect(await page.locator('.aud-art svg').first().evaluate((n) => getComputedStyle(n).animationName)).toBe('none');
  await play(page);
});
