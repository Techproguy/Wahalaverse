/* WahalaVerse — Character Audit UI. Renders strings for app.js's page slot and owns its own
   small state. All game logic lives in audit-engine.js; all copy in audit-pack-2026.js.
   Exposes window.WahalaAuditUI.create(deps) -> { view, handle, enter, leave }. */
(function () {
  'use strict';
  const KEY = 'wv_audit_run', TAP_GUARD_MS = 260, PRINT_MS = 1500, MAX_INTERRUPTS = 2;
  function create({ render, esc, saveActivity, toast, markAdult }) {
    const E = window.WahalaAudit, P = window.WAHALA_AUDIT_2026, A = window.WahalaArt;
    const S = { loaded: false, run: null, name: '', phase: 'start', rival: null, badLink: false, interrupt: null, interrupts: 0, react: null };
    let timer = null, guard = null;
    const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, seed: S.run.seed, answers: S.run.answers, name: S.name })); } catch (_) { /* private mode */ } }
    function clear() { try { localStorage.removeItem(KEY); } catch (_) { /* private mode */ } }
    function load() {
      S.loaded = true;
      try {
        const raw = JSON.parse(localStorage.getItem(KEY) || 'null'), run = E.restore(P, raw);
        if (!run) return;
        S.run = run; S.name = E.cleanName(raw.name);
        S.phase = E.isDone(P, run) ? 'verdict' : run.answers.length ? 'resume' : 'start';
      } catch (_) { /* unreadable save: start clean */ }
    }
    // Called when the page is opened (URL or navigation). token = ?vs=
    function enter(token) {
      if (!S.loaded) load();
      if (token != null) { S.rival = E.decodeRival(P, token); S.badLink = !S.rival; }
      if (S.phase === 'printing') S.phase = 'verdict';
    }
    function leave() { clearTimeout(timer); clearTimeout(guard); if (S.phase === 'printing') S.phase = 'verdict'; document.body.classList.remove('aud-live'); }

    function paint(focus) {
      render(); document.body.classList.toggle('aud-live', S.phase === 'question' || S.phase === 'interrupt');
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (focus !== false) { const h = document.querySelector('[data-aud-focus]'); if (h) h.focus({ preventScroll: true }); }
      // A second tap meant for the last question must not answer the next one.
      clearTimeout(guard);
      const btns = document.querySelectorAll('.aud-opt[data-guard]');
      if (btns.length) guard = setTimeout(() => btns.forEach((b) => { b.disabled = false; }), TAP_GUARD_MS);
    }
    function begin() {
      const n = document.getElementById('aud-name'); if (n) S.name = E.cleanName(n.value);
      markAdult();
      const seed = (window.crypto && crypto.getRandomValues) ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now() >>> 0;
      S.run = E.createRun(seed); S.react = null; S.interrupt = null; S.interrupts = 0; S.phase = 'question'; save(); paint();
    }
    function choose(qid, o) {
      if (S.phase !== 'question' || !E.answer(P, S.run, qid, o)) return;
      save(); S.react = E.lastReaction(P, S.run);
      if (E.isDone(P, S.run)) {
        const v = E.verdict(P, S.run); saveActivity('character_audit_completed', { verdict: v.title, index: v.index });
        if (calm()) { S.phase = 'verdict'; return paint(); }
        S.phase = 'printing'; paint(); timer = setTimeout(reveal, PRINT_MS); return;
      }
      const live = S.interrupts < MAX_INTERRUPTS ? E.liveContradiction(P, S.run, 7) : null;
      if (live) { S.interrupts++; S.interrupt = live; S.phase = 'interrupt'; }
      paint();
    }
    function reveal() { clearTimeout(timer); if (S.phase !== 'printing') return; S.phase = 'verdict'; paint(); }

    const base = () => location.origin + location.pathname.replace(/[^/]*$/, '');
    function spec(v, challenge) {
      const url = base() + 'audit.html' + (challenge ? '?vs=' + E.encodeRival(v, S.name) : '');
      return {
        game: '2026 Character Audit', title: v.title, sub: `Charge: ${v.charge}`, face: v.face, stamp: 'GUILTY',
        big: `${v.index}/100`, bigLabel: S.name ? `${S.name}’s wahala`.slice(0, 22) : 'Wahala index',
        rows: v.evidence.slice(0, 2).map((x) => ({ k: x.text })).concat(E.DIMS.map((d, i) => ({ k: P.traits[d].label, n: v.traits[i] })).sort((a, b) => b.n - a.n).slice(0, 2).map((t) => ({ k: t.k, v: t.n + '%' }))),
        quote: v.contradiction.kind === 'rule' ? v.contradiction.line : v.warning,
        hook: 'Now open YOUR file.', url, file: 'character-audit-2026',
        caption: challenge ? `The court gave me ${v.index}/100 for wahala. “${v.title}.”\n\nYour turn. Let’s see who is worse. ${P.hashtag}` : E.captionFor(P, v),
      };
    }

    // --- views ---
    const art = (face, cls) => `<div class="aud-art ${cls || ''}">${A.mascot(face)}</div>`;
    const pill = (t) => `<span class="aud-tag">${t}</span>`;
    function rivalBox() {
      if (S.badLink) return `<p class="aud-rival">That challenge link is damaged, but your own audit still works.</p>`;
      return S.rival ? `<div class="aud-rival">${A.mascot(S.rival.face, { size: 84 })}<p><b>${esc(S.rival.name)}</b> has already been convicted: <b>${esc(S.rival.title)}</b>, ${S.rival.index}/100. Finish your audit to see who is worse.</p></div>` : '';
    }
    function start() {
      const resume = S.phase === 'resume';
      return `<main class="shell aud aud-start"><section class="aud-hero"><div class="aud-heroart">${art('judge', 'float')}<span class="aud-stamp s1" aria-hidden="true">CASE OPEN</span></div>
        <div class="aud-herotext">${pill('Year-end special')}<h1 tabindex="-1" data-aud-focus><span>2026</span> Character Audit</h1><p class="aud-lede">Your year. Your receipts. Your wahala.</p>
        <p>Eleven questions about how you really behaved. We compare your statements, find the lies, and print your verdict.</p>${rivalBox()}
        ${resume ? `<div class="aud-resume"><p>You left in the middle of question ${S.run.answers.length + 1}. The court noticed.</p><button class="button primary block" data-action="aud-continue">Continue my audit</button><button class="button ghost block" data-action="aud-reset">Start again</button></div>`
          : `<label class="aud-label" for="aud-name">Name on the file <small>(optional, a nickname is fine)</small></label><input id="aud-name" class="aud-input" maxlength="${E.NAME_MAX}" autocomplete="off" placeholder="e.g. Tola the Innocent" value="${esc(S.name)}"><button class="button primary block aud-go" data-action="aud-start">Open my file</button>`}
        <p class="aud-fine">For adults: by starting you confirm you are 18 or older. This is comedy, not a psychological test. Your answers stay on this device. <a href="privacy.html" target="_blank" rel="noopener">Privacy &amp; data</a></p></div></section></main>`;
    }
    function bar(n, t) { return `<div class="aud-bar" role="progressbar" aria-label="Audit progress" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${n}">${Array.from({ length: t }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`; }
    function question() {
      const q = E.current(P, S.run), r = S.react;
      return `<main class="shell aud aud-q"><div class="aud-top"><button class="aud-back" data-action="${S.run.answers.length ? 'aud-undo' : 'aud-exit'}">← ${S.run.answers.length ? 'Change last answer' : 'Leave'}</button><span>${q.number} / ${q.total}</span></div>${bar(q.number - 1, q.total)}
        <div class="aud-witness">${art(r ? r.face : 'sus', 'pop')}<div class="aud-bubble" role="status">${r && r.quip ? esc(r.quip) : 'Sit down. Do not touch anything. Let’s begin.'}</div></div>
        <section class="aud-file ${q.kind === 'followup' ? 'hot' : ''}"><span class="aud-topic">${esc(q.topic)}</span><h1 tabindex="-1" data-aud-focus>${esc(q.q)}</h1>
        <div class="aud-opts">${q.options.map((o, i) => `<button class="aud-opt" data-guard data-action="aud-answer" data-q="${q.id}" data-o="${i}" ${S.run.answers.length ? 'disabled' : ''}><b aria-hidden="true">${String.fromCharCode(65 + i)}</b><span>${esc(o)}</span></button>`).join('')}</div></section></main>`;
    }
    function versus(c) { return `<div class="aud-vs"><blockquote><small>First</small>${esc(c.a)}</blockquote><blockquote><small>Then</small>${esc(c.b)}</blockquote></div><p class="aud-line">${esc(c.line)}</p>`; }
    function interrupt() {
      return `<main class="shell aud aud-int"><section class="aud-objection">${art(S.interrupts === 1 ? 'shock' : 'rage', 'shake')}<span class="aud-stamp big" aria-hidden="true">HOLD ON</span><h1 tabindex="-1" data-aud-focus>${S.interrupts === 1 ? 'Something is not adding up.' : 'You are doing it again.'}</h1>${versus(S.interrupt)}<button class="button primary block" data-action="aud-carry">${S.interrupts === 1 ? 'I can explain. Continue.' : 'Just continue.'}</button></section></main>`;
    }
    function printing() { return `<main class="shell aud aud-print"><section role="status">${art('judge', 'shake')}<h1 tabindex="-1" data-aud-focus>Printing your verdict…</h1><div class="aud-printer" aria-hidden="true"><i></i></div><button class="button ghost" data-action="aud-reveal">Skip</button></section></main>`; }
    function comparison(v) {
      if (!S.rival) return '';
      const r = S.rival, c = E.compare(P, v, r), head = c.winner === 'tie' ? 'It is a draw. Both of you should be ashamed.' : c.winner === 'you' ? `You are worse than ${r.name}.` : `${r.name} is worse than you.`;
      const row = (label, a, b) => `<div class="aud-cmp"><span>${esc(label)}</span><div><i style="width:${a}%"></i><b>${a}%</b></div><div class="them"><i style="width:${b}%"></i><b>${b}%</b></div></div>`;
      return `<section class="aud-block aud-compare"><h2>You vs ${esc(r.name)}</h2><p class="aud-line">${esc(head)}</p><p>${esc(c.joint)}</p><p class="aud-key"><span></span>You <span class="them"></span>${esc(r.name)}</p>${row('Wahala index', v.index, r.index)}${row(c.biggest.label, c.biggest.you, c.biggest.them)}${row(c.closest.label, c.closest.you, c.closest.them)}<p><b>${c.likeness}% alike.</b> ${esc(r.name)}’s verdict: ${esc(r.title)}.</p></section>`;
    }
    function verdict() {
      const v = E.verdict(P, S.run);
      return `<main class="shell aud aud-verdict"><div class="aud-vgrid"><section class="aud-vhero"><div class="aud-heroart">${art(v.face, 'float')}<span class="aud-stamp big thunk" aria-hidden="true">GUILTY</span></div><p class="aud-case">Case ${v.caseNo}${S.name ? ' · ' + esc(S.name) : ''}</p><h1 tabindex="-1" data-aud-focus>${esc(v.title)}</h1><p class="aud-charge">Charge: ${esc(v.charge)}, with ${esc(v.aggravating)}.</p><p class="aud-accuse">${esc(v.accusation)}</p>
        <div class="aud-share"><button class="button primary block" data-action="aud-share" data-to="x">Share on X</button><button class="button secondary block" data-action="aud-share" data-to="wa">WhatsApp Status</button><button class="button pink block" data-action="aud-challenge">Challenge a friend</button></div></section>
        <section class="aud-receipt"><header><strong>WAHALAVERSE</strong><span>Character receipt · 2026</span></header>
          <h2>Evidence</h2><ol>${v.evidence.map((x) => `<li><small>Q${x.no}</small>${esc(x.text)}</li>`).join('')}</ol>
          <h2>The contradiction</h2>${versus(v.contradiction)}
          <h2>Itemised character</h2><dl>${v.items.map((i) => `<div><dt>${esc(i.label)}</dt><dd>${i.pct}%</dd></div>`).join('')}<div class="total"><dt>Wahala index</dt><dd>${v.index}/100</dd></div></dl>
          <h2>In your defence</h2><p>${esc(v.redeeming)}${v.redeemingProof ? ` <em>On record: ${esc(v.redeemingProof)}</em>` : ''}</p>
          <h2>2027 warning</h2><p class="aud-warn">${esc(v.warning)}</p><footer>No refunds. No exchange. Thank you for your behaviour.</footer></section></div>
        ${comparison(v)}
        <section class="aud-block aud-next"><button class="button secondary" data-action="aud-reset">Audit me again</button><button class="button ghost" data-action="nav" data-page="survive2">Play Survive Naija</button><button class="button ghost" data-action="nav" data-page="create">Test your friends</button></section></main>`;
    }
    function view() { return ({ start, resume: start, question, interrupt, printing, verdict }[S.phase] || start)(); }

    function handle(action, t) {
      switch (action) {
        case 'aud-start': begin(); return true;
        case 'aud-continue': S.phase = 'question'; S.react = null; paint(); return true;
        case 'aud-reset': clear(); S.run = null; S.phase = 'start'; S.react = null; paint(); return true;
        case 'aud-answer': choose(t.dataset.q, Number(t.dataset.o)); return true;
        case 'aud-undo': E.undo(S.run); save(); S.react = E.lastReaction(P, S.run); paint(); return true;
        case 'aud-exit': clear(); S.run = null; S.phase = 'start'; paint(); return true;
        case 'aud-carry': S.phase = 'question'; S.interrupt = null; paint(); return true;
        case 'aud-reveal': reveal(); return true;
        case 'aud-share': window.WahalaShare.open(spec(E.verdict(P, S.run)), t.dataset.to); return true;
        case 'aud-challenge': window.WahalaShare.open(spec(E.verdict(P, S.run), true), 'wa'); if (S.name) toast('Your nickname and score go inside this link. Your answers do not.'); return true;
        default: return false;
      }
    }
    return { view, handle, enter, leave, _spec: () => spec(E.verdict(P, S.run)) };
  }
  window.WahalaAuditUI = { create };
})();
