// Visual acceptance screenshots + the og-audit.jpg link-preview image.
//   python3 -m http.server 8080 &   then   node scripts/audit-shots.js [outDir]
const { chromium, devices } = require('@playwright/test'), fs = require('fs'), path = require('path');
const out = process.argv[2] || 'test-results/audit-shots', base = 'http://127.0.0.1:8080';
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const phone = async () => { const c = await b.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce' }); const p = await c.newPage(); await p.addInitScript(() => localStorage.setItem('wv_intro_welcome', '1')); return p; };
  const seed = (p, s, answers, name) => p.addInitScript(([k, v]) => localStorage.setItem(k, v), ['wv_audit_run', JSON.stringify({ v: 2, seed: s, answers, name })]);
  const E = require('../audit-engine.js'), P = require('../audit-pack-2026.js'), { play } = require('./audit-balance.js');
  const shot = (p, n, full) => p.screenshot({ path: path.join(out, n + '.png'), fullPage: !!full });
  const jobs = [];
  jobs.push((async () => { const p = await phone(); await p.goto(base + '/'); await shot(p, '01-home', true); await p.goto(base + '/?page=audit'); await shot(p, '02-start', true);
    await p.locator('[data-action="aud-start"]').click(); await shot(p, '03-question-1');
    let hit = false; for (let i = 0; i < 10; i++) { const t = await p.locator('.aud-opt span').allInnerTexts(); const k = Math.max(0, t.findIndex((x) => /things are tight|joined the search|went to the toilet/.test(x))); await p.locator('.aud-opt').nth(k).click();
      await p.waitForTimeout(60); if (await p.locator('.aud-objection').count()) { if (!hit) await shot(p, '05-interruption'); hit = true; await p.locator('[data-action="aud-carry"]').click(); } if (i === 4) await shot(p, '04-question-mid'); } })());
  jobs.push((async () => { const run = play(77), p = await phone(); await seed(p, run.seed, run.answers, 'Tola'); const rival = E.encodeRival(E.verdict(P, play(12)), 'Emeka'); await p.goto(base + '/?page=audit#vs=' + rival); await shot(p, '06-verdict-first-screen'); await p.locator('.aud-case-file summary').click(); await shot(p, '07-verdict-full-case-file', true); await p.locator('[data-action="aud-challenge"]').click(); await shot(p, '08-summon-friends'); await p.keyboard.press('Escape'); await p.locator('[data-to="x"]').click(); await p.locator('.ws-preview img').waitFor(); await shot(p, '09-share-card'); await p.keyboard.press('Escape'); await p.locator('[data-action="aud-appeal"]').click(); await shot(p, '10-appeal-question'); for (let i = 0; i < 3; i++) { await p.waitForTimeout(320); await p.locator('.aud-opt').nth(1).click(); } await shot(p, '11-appeal-result'); })());
  jobs.push((async () => { const run = play(77), c = await b.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce' }), p = await c.newPage(); await p.addInitScript(() => localStorage.setItem('wv_intro_welcome', '1')); await p.goto(base + '/?page=audit'); await shot(p, '12-desktop-start'); await seed(p, run.seed, run.answers, 'Tola'); await p.goto(base + '/?page=audit'); await shot(p, '13-desktop-verdict'); await p.goto(base + '/'); await shot(p, '14-desktop-home', true); })());
  // Cards: render specs straight through share.js, for three verdicts and the longest title.
  jobs.push((async () => { const longest = P.archetypes.slice().sort((x, y) => y.title.length - x.title.length)[0].id; let k = 1; while (E.verdict(P, play(k)).id !== longest) k++;
    for (const [n, i, nm] of [['a', 77, 'Tola'], ['b', 5, ''], ['longest', k, 'Oluwadamilola of Abuja']]) { const run = play(i), p = await phone(); await seed(p, run.seed, run.answers, nm); await p.goto(base + '/?page=audit');
      for (const f of ['x', 'wa']) { await p.locator('[data-action="aud-share"]').click(); await p.locator(`[data-ws="${f}"]`).click(); await p.locator(`.ws-preview[data-fmt="${f}"]:not([aria-busy]) img:not([hidden])`).waitFor(); await p.waitForTimeout(400); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-ws="save"]').click()]); await d.saveAs(path.join(out, `card-${n}-${f}.png`)); await p.keyboard.press('Escape'); } } })());
  jobs.push((async () => { const c = await b.newContext({ viewport: { width: 1200, height: 630 } }), p = await c.newPage(); await p.goto(base + '/privacy.html');
    await p.addScriptTag({ url: '/audit-art.js' }); await p.addStyleTag({ url: '/audit.css' });
    await p.evaluate(() => { document.body.innerHTML = `<div style="position:fixed;inset:0;background:radial-gradient(circle at 26% 50%,#3a4a24,#101020 46%);display:grid;grid-template-columns:520px 1fr;align-items:center;gap:30px;padding:0 50px"><div>${WahalaArt.mascot('judge')}</div><div><span class="aud-tag" style="font-size:24px">Your year. Your receipts.</span><h1 style="font:400 88px/1.04 var(--display);letter-spacing:0;margin:22px 0;color:#fff"><span style="color:var(--lime)">2026</span><br>Character<br>Audit</h1><span class="aud-stamp" style="font-size:40px">OPEN YOUR FILE</span></div></div>`; });
    await p.evaluate(() => Promise.all([document.fonts.load("400 80px 'Bowlby One'"), document.fonts.load("700 20px 'Space Mono'")])); await p.waitForTimeout(700); await p.screenshot({ path: 'assets/og-audit.jpg', type: 'jpeg', quality: 86 }); })());
  await Promise.all(jobs); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
