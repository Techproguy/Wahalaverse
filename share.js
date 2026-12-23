/* WahalaVerse — result cards + share sheet, used by every game.
   card(spec, 'wa') -> 1080x1920 canvas (WhatsApp Status);  card(spec, 'x') -> 1600x900 (X).
   open(spec) shows the sheet. Everything is drawn on this device; nothing is uploaded.

   spec: { game, title, sub, face, stamp, big, bigLabel, rows:[{k,v}], quote, hook,
           caption, url, file, onShare(via),
           linkOnly, note }   linkOnly -> no image, just an invitation link to send
   Exposes window.WahalaShare. */
(function () {
  'use strict';
  const INK = '#12101f', LIME = '#d1fa49', PAPER = '#fbf6e9', PINK = '#ff4f86', NIGHT = '#101020';
  const DISPLAY = "'Bowlby One','Space Grotesk',sans-serif", MONO = "'Space Mono',ui-monospace,Menlo,monospace", BODY = "'DM Sans',system-ui,sans-serif";
  const SITE = 'wahalaverse.vercel.app';
  const SIZE = { wa: [1080, 1920], x: [1600, 900] };

  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const all = ["400 60px 'Bowlby One'", "700 30px 'Space Mono'", "700 30px 'DM Sans'", "800 30px 'DM Sans'", "700 30px 'Space Grotesk'"].flatMap((f) => [document.fonts.load(f, 'Aa'), document.fonts.load(f, '₦')]);
    return Promise.race([Promise.all(all), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  }
  function loadImg(src) {
    return new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
  }
  function wrap(ctx, text, maxW) {
    const out = [];
    String(text).split('\n').forEach((para) => {
      let cur = '';
      para.split(/\s+/).forEach((w) => {
        const t = cur ? cur + ' ' + w : w;
        if (cur && ctx.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t;
      });
      out.push(cur);
    });
    return out;
  }
  // Largest size (stepping down) at which text fits in maxLines; truncates only as a last resort.
  function fit(ctx, text, font, maxW, maxLines, from, to) {
    let size = from, lines;
    for (; size >= to; size -= 2) {
      ctx.font = font(size); lines = wrap(ctx, text, maxW);
      if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxW)) return { size, lines };
    }
    size = to; ctx.font = font(size); lines = wrap(ctx, text, maxW);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/[\s,.;:]*$/, '') + '…'; }
    return { size, lines };
  }
  function put(ctx, f, font, x, y, lh, color, align) {
    ctx.font = font(f.size); ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
    f.lines.forEach((l, i) => ctx.fillText(l, x, y + f.size * 0.82 + i * f.size * lh));
    return y + f.lines.length * f.size * lh;
  }
  const display = (s) => `400 ${s}px ${DISPLAY}`, mono = (s) => `700 ${s}px ${MONO}`, body = (s) => `700 ${s}px ${BODY}`;

  function backdrop(ctx, W, H) {
    ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H);
    // sunburst behind the mascot
    const cx = W > H ? W * 0.23 : W / 2, cy = W > H ? H * 0.36 : H * 0.2, R = Math.hypot(W, H);
    ctx.save(); ctx.translate(cx, cy);
    for (let i = 0; i < 24; i += 2) { ctx.fillStyle = 'rgba(180,163,255,.10)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, i * Math.PI / 12, (i + 1) * Math.PI / 12); ctx.fill(); }
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, W * 0.42); g.addColorStop(0, 'rgba(209,250,73,.30)'); g.addColorStop(1, 'rgba(209,250,73,0)');
    ctx.fillStyle = g; ctx.fillRect(-R, -R, 2 * R, 2 * R); ctx.restore();
  }
  function tape(ctx, x, y, w, h, rot, text, size) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = LIME; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = INK; ctx.font = mono(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); ctx.fillText(text, 0, 2); ctx.restore();
  }
  function paper(ctx, x, y, w, h) {
    const t = 18;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 16; ctx.fillStyle = PAPER; ctx.beginPath();
    ctx.moveTo(x, y); const n = Math.round(w / (t * 2)), s = w / n;
    for (let i = 0; i < n; i++) { ctx.lineTo(x + s * (i + 0.5), y - t); ctx.lineTo(x + s * (i + 1), y); }
    ctx.lineTo(x + w, y + h);
    for (let i = n; i > 0; i--) { ctx.lineTo(x + s * (i - 0.5), y + h + t); ctx.lineTo(x + s * (i - 1), y + h); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function dash(ctx, x, y, w) { ctx.save(); ctx.strokeStyle = INK; ctx.globalAlpha = 0.45; ctx.lineWidth = 3; ctx.setLineDash([12, 9]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); ctx.restore(); }
  function stamp(ctx, text, x, y, size, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = display(size); const w = ctx.measureText(text).width + size * 0.8, h = size * 1.55;
    ctx.fillStyle = PINK; ctx.strokeStyle = '#fff'; ctx.lineWidth = size * 0.09; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, size * 0.2); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.04); ctx.restore();
  }
  // Rows on the receipt: short key/value pairs, or full-width evidence lines when v is empty.
  function rows(ctx, list, x, y, w, size, maxLines) {
    list.forEach((r) => {
      if (r.v) {
        ctx.font = mono(size); ctx.textBaseline = 'alphabetic'; ctx.fillStyle = INK;
        const vw = ctx.measureText(r.v).width; ctx.textAlign = 'right'; ctx.fillText(r.v, x + w, y + size);
        ctx.textAlign = 'left'; let k = r.k; while (k.length > 4 && ctx.measureText(k).width > w - vw - size) k = k.slice(0, -2) + '…'; ctx.fillText(k, x, y + size);
        const kw = ctx.measureText(k).width; ctx.save(); ctx.globalAlpha = 0.35; ctx.fillRect(x + kw + 14, y + size - 4, Math.max(0, w - kw - vw - 28), 3); ctx.restore();
        y += size * 1.6;
      } else {
        const f = fit(ctx, r.k, body, w - size * 1.3, maxLines, size, size * 0.8);
        ctx.fillStyle = PINK; ctx.beginPath(); ctx.arc(x + size * 0.36, y + f.size * 0.6, size * 0.2, 0, 7); ctx.fill();
        y = put(ctx, f, body, x + size * 1.15, y, 1.24, INK) + size * 0.5;
      }
    });
    return y;
  }

  // Score line, rows and quote. Called twice: once off-screen to measure, once for real.
  function receipt(ctx, spec, x, y, w, k, quoteLines) {
    if (spec.big) {
      const bf = fit(ctx, spec.big, display, w * 0.6, 1, 94 * k, 40);
      ctx.font = display(bf.size); ctx.fillStyle = INK; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'right'; ctx.fillText(bf.lines[0], x + w, y + 80 * k);
      const left = w - ctx.measureText(bf.lines[0]).width - 24, lf = fit(ctx, String(spec.bigLabel || '').toUpperCase(), mono, left, 2, 30 * k, 18);
      put(ctx, lf, mono, x, y + 80 * k - lf.lines.length * lf.size * 1.15, 1.15, INK);
      y += 108 * k; dash(ctx, x, y, w); y += 30 * k;
    }
    y = rows(ctx, spec.rows || [], x, y, w, 36 * k, 2);
    if (spec.quote) { y += 6; dash(ctx, x, y, w); y += 30 * k; y = put(ctx, fit(ctx, spec.quote, body, w, quoteLines, 42 * k, 28 * k), body, x, y, 1.22, '#c21d56'); }
    return y;
  }
  function receiptPaper(ctx, spec, px, top, bottom, pw, k, pad) {
    const iw = pw - pad * 2, probe = document.createElement('canvas').getContext('2d');
    let lines = 5, h;
    do { h = receipt(probe, spec, 0, 0, iw, k, lines) + 60 * k; } while (h > bottom - top && --lines > 1);
    // Still too tall (long title + long evidence): scale the whole receipt down to fit.
    while (h > bottom - top && k > 0.7) { k -= 0.03; h = receipt(probe, spec, 0, 0, iw, k, 3) + 60 * k; lines = 3; }
    const y = top + Math.max(0, (bottom - top - h) / 2);
    paper(ctx, px, y, pw, h); receipt(ctx, spec, px + pad, y + 32 * k, iw, k, lines);
  }

  async function card(spec, format) {
    await loadFonts();
    const [W, H] = SIZE[format], c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'), face = await loadImg(window.WahalaArt.dataUrl(spec.face || 'smirk', 880));
    backdrop(ctx, W, H);
    const kicker = String(spec.game).toUpperCase(), tall = format === 'wa';
    if (tall) {
      // WhatsApp overlays its own controls on the top ~150px and bottom ~200px: keep those quiet.
      const m = 80, w = W - m * 2;
      tape(ctx, W / 2, 178, W + 60, 62, -0.022, `${kicker}  ✦  ${kicker}  ✦  ${kicker}`, 30);
      ctx.drawImage(face, W / 2 - 235, 226, 470, 395);
      if (spec.stamp) stamp(ctx, spec.stamp, W - 235, 560, 54, -0.16);
      let y = 646;
      y = put(ctx, fit(ctx, spec.title, display, w, 3, 92, 52), display, W / 2, y, 1.1, '#fff', 'center') + 14;
      if (spec.sub) y = put(ctx, fit(ctx, spec.sub, body, w, 2, 36, 28), body, W / 2, y, 1.25, LIME, 'center');
      receiptPaper(ctx, spec, m, y + 48, 1672, w, 1, 52);
      ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = body(36); ctx.fillText(spec.hook || 'Your turn.', W / 2, 1745);
      ctx.fillStyle = LIME; ctx.font = mono(34); ctx.fillText(SITE, W / 2, 1795);
    } else {
      const lx = 64, lw = 720, px = 850, pw = 686;
      tape(ctx, W / 2, 40, W + 60, 50, -0.006, Array(4).fill(kicker).join('  ✦  '), 26);
      ctx.drawImage(face, lx + 90, 84, 480, 404);
      if (spec.stamp) stamp(ctx, spec.stamp, lx + 560, 430, 50, -0.16);
      let y = 508;
      const tf = fit(ctx, spec.title, display, lw, 3, 82, 48);
      y = put(ctx, tf, display, lx, y, 1.1, '#fff') + 12;
      if (spec.sub) put(ctx, fit(ctx, spec.sub, body, lw, 2, 34, 26), body, lx, y, 1.25, LIME);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fff'; ctx.font = mono(28); ctx.fillText(SITE, lx, 862);
      receiptPaper(ctx, spec, px, 118, 842, pw, 0.97, 44);
    }
    return c;
  }

  // --- links ---
  const xUrl = (s) => 'https://x.com/intent/tweet?' + new URLSearchParams({ text: s.caption, url: s.url }).toString();
  const waUrl = (s) => 'https://wa.me/?' + new URLSearchParams({ text: s.caption + '\n' + s.url }).toString();

  // --- sheet ---
  let el = null, back = null, seq = 0;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function close() { if (!el) return; el.remove(); el = null; seq++; document.removeEventListener('keydown', onKey, true); try { back && back.focus(); } catch (_) { /* gone */ } }
  function onKey(ev) {
    if (!el) return;
    if (ev.key === 'Escape') { ev.preventDefault(); close(); return; }
    if (ev.key !== 'Tab') return;
    const f = Array.from(el.querySelectorAll('button:not([disabled]),a[href],textarea')).filter((n) => n.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); } else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  }
  const say = (m) => { const n = el && el.querySelector('.ws-status'); if (n) n.textContent = m; };
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (_) {
      const a = el.querySelector('textarea'); const keep = a.value; a.value = t; a.select(); const ok = document.execCommand('copy'); a.value = keep; return ok;
    }
  }
  // An invitation: a link to send to people. No picture, so it is one tap to WhatsApp.
  function openLink(spec) {
    close(); back = document.activeElement; seq++;
    el = document.createElement('div'); el.className = 'ws-backdrop';
    el.innerHTML = `<div class="ws-sheet" role="dialog" aria-modal="true" aria-labelledby="ws-title">
      <div class="ws-head"><h2 id="ws-title">Send the summons</h2><button type="button" class="ws-close" data-ws="close" aria-label="Close">✕</button></div>
      <label class="ws-label" for="ws-cap">Your message. Edit it, make it yours.</label><textarea id="ws-cap" rows="6" maxlength="600">${esc(spec.caption)}</textarea>
      <div class="ws-actions"><a class="button primary ws-main" data-ws="wa" target="_blank" rel="noopener">Send on WhatsApp</a><a class="button secondary" data-ws="x" target="_blank" rel="noopener">Post on X</a><button type="button" class="button secondary" data-ws="link">Copy link</button><button type="button" class="button secondary ws-main" data-ws="more" hidden>More apps</button></div>
      <p class="ws-hint">${esc(spec.note || '')}</p><p class="ws-status" role="status" aria-live="polite"></p></div>`;
    document.body.appendChild(el); document.addEventListener('keydown', onKey, true);
    const $ = (s) => el.querySelector(s), now = () => Object.assign({}, spec, { caption: $('textarea').value.trim() });
    const links = () => { $('[data-ws=wa]').href = waUrl(now()); $('[data-ws=x]').href = xUrl(now()); };
    links(); $('textarea').addEventListener('input', links); $('[data-ws=more]').hidden = !navigator.share;
    el.addEventListener('click', async (ev) => {
      const b = ev.target.closest('[data-ws]'), k = b && b.dataset.ws;
      if (ev.target === el || k === 'close') return close();
      if (k === 'link') say(await copyText(spec.url) ? 'Link copied. Send it to three people.' : 'Could not copy the link here. Use WhatsApp or X.');
      if (k === 'more') { try { await navigator.share({ text: now().caption + '\n' + spec.url }); } catch (err) { if (err && err.name !== 'AbortError') say('Sharing did not work here. Copy the link.'); } }
    });
    $('.ws-close').focus();
  }
  function open(spec, startFormat) {
    if (spec.linkOnly) return openLink(spec);
    const done = (via) => { if (spec.onShare) spec.onShare(via); };
    close(); back = document.activeElement; const my = ++seq; let fmt = startFormat || 'x'; const made = {};
    el = document.createElement('div'); el.className = 'ws-backdrop';
    el.innerHTML = `<div class="ws-sheet" role="dialog" aria-modal="true" aria-labelledby="ws-title">
      <div class="ws-head"><h2 id="ws-title">Share your result</h2><button type="button" class="ws-close" data-ws="close" aria-label="Close">✕</button></div>
      <div class="ws-tabs" role="group" aria-label="Card shape"><button type="button" data-ws="x">𝕏 post</button><button type="button" data-ws="wa">WhatsApp Status</button></div>
      <div class="ws-preview" aria-busy="true"><span class="ws-wait">Printing your card…</span><img alt="" hidden></div>
      <label class="ws-label" for="ws-cap">Caption. Edit it, make it yours.</label>
      <textarea id="ws-cap" rows="4" maxlength="600">${esc(spec.caption)}</textarea>
      <div class="ws-count" aria-live="polite"></div>
      <div class="ws-actions">
        <button type="button" class="button primary ws-main" data-ws="share" disabled></button>
        <button type="button" class="button secondary" data-ws="save" disabled>Save image</button>
        <button type="button" class="button secondary" data-ws="copyimg" disabled>Copy image</button>
        <button type="button" class="button secondary" data-ws="copy">Copy caption + link</button>
        <a class="button secondary" data-ws="post" target="_blank" rel="noopener"></a>
      </div>
      <p class="ws-hint"></p><p class="ws-status" role="status" aria-live="polite"></p></div>`;
    document.body.appendChild(el); document.addEventListener('keydown', onKey, true);
    const $ = (s) => el.querySelector(s), cap = $('textarea'), img = $('img');
    const now = () => Object.assign({}, spec, { caption: cap.value.trim() });
    const canFiles = (f) => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [f] })); } catch (_) { return false; } };
    const canCopyImg = !!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem);
    function links() {
      const s = now(), post = $('[data-ws=post]'), n = window.WahalaAudit ? window.WahalaAudit.xLength(s.caption + ' ' + s.url) : 0;
      post.href = fmt === 'x' ? xUrl(s) : waUrl(s); post.textContent = fmt === 'x' ? 'Write the post on X' : 'Send text on WhatsApp';
      const cnt = $('.ws-count'); cnt.textContent = fmt === 'x' ? `${n} / 280 with link` : ''; cnt.classList.toggle('over', fmt === 'x' && n > 280);
    }
    async function show() {
      const want = fmt;
      el.querySelectorAll('.ws-tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ws === fmt)));
      $('.ws-preview').dataset.fmt = fmt; links();
      if (!made[want]) {
        img.hidden = true; $('.ws-wait').hidden = false; $('.ws-wait').textContent = 'Printing your card…'; ['share', 'save', 'copyimg'].forEach((k) => { $(`[data-ws=${k}]`).disabled = true; });
        try {
          const c = await card(spec, want), blob = await new Promise((r) => c.toBlob(r, 'image/png'));
          if (!blob) throw new Error('no image');
          made[want] = { src: c.toDataURL('image/jpeg', 0.85), blob, file: new File([blob], `${spec.file || 'wahalaverse'}-${want === 'x' ? 'x' : 'status'}.png`, { type: 'image/png' }) };
        } catch (err) { if (my === seq) { $('.ws-wait').textContent = 'The image could not be made on this browser. The caption and link still work.'; $('.ws-preview').removeAttribute('aria-busy'); } return; }
        if (my !== seq || want !== fmt) return;
      }
      const m = made[want]; img.src = m.src; img.alt = `Result card: ${spec.title}`; img.hidden = false; $('.ws-wait').hidden = true; $('.ws-preview').removeAttribute('aria-busy');
      const native = canFiles(m.file), main = $('[data-ws=share]');
      main.hidden = !native; main.disabled = false; main.textContent = fmt === 'x' ? 'Share image to X' : 'Share image to WhatsApp';
      $('[data-ws=save]').disabled = false; const ci = $('[data-ws=copyimg]'); ci.hidden = !canCopyImg || native; ci.disabled = false;
      $('[data-ws=save]').classList.toggle('primary', !native); $('[data-ws=save]').classList.toggle('secondary', native);
      $('.ws-hint').textContent = native ? (fmt === 'x' ? 'Opens your phone’s share menu. Choose X. Your caption is copied too, in case X drops it.' : 'Opens your phone’s share menu. Choose WhatsApp, then My status. Your caption is copied too.')
        : (fmt === 'x' ? 'X does not let websites attach pictures. Save or copy the image, then add it to your post.' : 'Save the image, then add it to your WhatsApp Status.');
    }
    cap.addEventListener('input', links);
    el.addEventListener('click', async (ev) => {
      if (ev.target === el) return close();
      const b = ev.target.closest('[data-ws]'); if (!b) return; const k = b.dataset.ws, m = made[fmt], s = now();
      if (k === 'close') return close();
      if (k === 'x' || k === 'wa') { fmt = k; say(''); return void show(); }
      if (k === 'post') return done(fmt === 'x' ? 'x' : 'whatsapp');
      if (k === 'copy') { done('copy'); return say(await copyText(s.caption + '\n' + s.url) ? 'Caption and link copied.' : 'Could not copy. Select the caption and copy it yourself.'); }
      if (!m) return;
      if (k === 'save') { const u = URL.createObjectURL(m.blob), a = document.createElement('a'); a.href = u; a.download = m.file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); done('save'); return say('Image saved. Check your downloads or gallery.'); }
      if (k === 'copyimg') { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': m.blob })]); done('copy'); say('Image copied. Paste it into your post.'); } catch (_) { say('Could not copy the image. Use Save image.'); } return; }
      if (k === 'share') {
        // share() must be called inside the tap; the clipboard copy is best-effort alongside it.
        const p = navigator.share({ files: [m.file], text: s.caption + '\n' + s.url });
        try { navigator.clipboard && navigator.clipboard.writeText(s.caption + '\n' + s.url).catch(() => {}); } catch (_) { /* optional */ }
        try { await p; done('menu'); } catch (err) { if (err && err.name !== 'AbortError') say('Sharing did not work here. Use Save image.'); }
      }
    });
    void show(); $('.ws-close').focus();
  }
  window.WahalaShare = { card, open, close, xUrl, waUrl };
})();
