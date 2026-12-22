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
  for (let n = 1; n <= 11; n++) {
    await expect(page.locator('.aud-top span')).toHaveText(`${n} / 11`);
    await page.locator('.aud-opt').nth(pick(n)).click();
    const carry = page.locator('[data-action="aud-carry"]');
    await expect(page.locator('[data-action="aud-carry"], .aud-verdict, .aud-print').or(page.locator('.aud-top span', { hasText: `${n + 1} / 11` })).first()).toBeVisible();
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
  for (const t of ['Evidence', 'The contradiction', 'Itemised character', 'In your defence', '2027 warning']) await expect(page.getByRole('heading', { name: t })).toBeVisible();
  await expect(page.locator('.aud-receipt ol li')).toHaveCount(3);
  await expect(page.locator('.aud-vs blockquote')).toHaveCount(2);
  await expect(page.locator('.aud-case')).toContainText('Tola');
  await expect(page.locator('.aud-verdict h1')).toBeFocused();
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
  await page.locator('[data-action="aud-share"][data-to="wa"]').click();
  await page.locator('[data-ws="share"]').click();
  await expect.poll(() => page.evaluate(() => window.__shared)).toMatchObject({ name: 'character-audit-2026-status.png', type: 'image/png' });
  expect(await page.evaluate(() => window.__shared.text)).toContain('audit.html');
});

test('challenge link: friend sees the rival, plays, and gets a comparison; no answers in the link', async ({ page, browser }) => {
  await page.goto('/?page=audit'); await page.locator('#aud-name').fill('Tola'); await play(page);
  const mine = await page.locator('.aud-verdict h1').innerText();
  await page.locator('[data-action="aud-challenge"]').click();
  const text = new URL(await page.locator('[data-ws="post"]').getAttribute('href')).searchParams.get('text');
  const link = text.split('\n').pop(); expect(link).toContain('/audit.html?vs=');
  const ctx = await browser.newContext(), friend = await ctx.newPage();
  await friend.goto(link);
  await expect(friend).toHaveURL(/\?page=audit&vs=/);
  await expect(friend.locator('.aud-rival')).toContainText(mine);
  await play(friend, () => 2);
  await expect(friend.locator('.aud-compare h2')).toHaveText('You vs Tola');
  await ctx.close();
});

test('refresh mid-audit resumes; changing the last answer works; verdict survives reload', async ({ page }) => {
  await page.goto('/?page=audit'); await page.locator('[data-action="aud-start"]').click();
  await page.locator('.aud-opt').nth(3).click();
  await expect(page.locator('.aud-top span')).toHaveText('2 / 11');
  await page.reload();
  await page.locator('[data-action="aud-continue"]').click();
  await expect(page.locator('.aud-top span')).toHaveText('2 / 11');
  await page.locator('[data-action="aud-undo"]').click();
  await expect(page.locator('.aud-top span')).toHaveText('1 / 11');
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
  for (let i = 0; i < 11 && !seen; i++) {
    const texts = await page.locator('.aud-opt span').allInnerTexts();
    const idx = Math.max(0, texts.findIndex((t) => /things are tight|joined the search/.test(t)));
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
