/* WahalaVerse — Character Audit UI. Renders strings for app.js's page slot and owns its own
   small state. All game logic lives in audit-engine.js; all copy in audit-pack-2026.js.
   Exposes window.WahalaAuditUI.create(deps) -> { view, handle, enter, leave }. */
(function () {
  'use strict';
  const KEY = 'wv_audit_run', TAP_GUARD_MS = 260, PRINT_MS = 1500, MAX_INTERRUPTS = 2;
  function create({ render, esc, saveActivity, markAdult, openGame }) {
    const E = window.WahalaAudit, P = window.WAHALA_AUDIT_2026, A = window.WahalaArt;
    const S = { loaded: false, run: null, name: '', faith: false, fixed: null, old: false, phase: 'start', rival: null, badLink: false, interrupt: null, interrupts: 0, react: null };
    const track = (n, p) => window.WahalaEvents.track(n, p); // switched off: see audit-events.js
    let timer = null, guard = null;
    const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function save() { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({}, S.run, { name: S.name }))); } catch (_) { /* private mode */ } }
    function clear() { try { localStorage.removeItem(KEY); } catch (_) { /* private mode */ } }
    function load() {
      S.loaded = true;
      try {
        const raw = JSON.parse(localStorage.getItem(KEY) || 'null'), run = E.restore(P, raw);
        if (!run) { S.old = !!raw; return; }
        S.run = run; S.faith = run.faith; S.name = E.cleanName(raw.name);
        S.phase = E.isDone(P, run) ? 'verdict' : run.answers.length ? 'resume' : 'start';
      } catch (_) { /* unreadable save: start clean */ }
    }
    // Called when the page is opened (URL or navigation). token = witness invite, fixed = ?case= number
    // (focus groups use it so that everybody in a session gets the same random questions).
    function enter(token, fixed) {
      if (!S.loaded) load();
      if (fixed != null) S.fixed = fixed;
      if (token != null) { S.rival = E.decodeRival(P, token); S.badLink = !S.rival; }
      if (S.phase === 'printing' || S.phase === 'appeal' || S.phase === 'bonus') S.phase = 'verdict';
    }
    function leave() { clearTimeout(timer); clearTimeout(guard); if (S.phase === 'printing') S.phase = 'verdict'; document.body.classList.remove('aud-live'); }

    function paint(focus) {
      render(); document.body.classList.toggle('aud-live', ['question', 'interrupt', 'bonus', 'appeal'].includes(S.phase));
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (focus !== false) { const h = document.querySelector('[data-aud-focus]'); if (h) h.focus({ preventScroll: true }); }
      // A second tap meant for the last question must not answer the next one.
      clearTimeout(guard);
      const btns = document.querySelectorAll('.aud-opt[data-guard]');
      if (btns.length) guard = setTimeout(() => btns.forEach((b) => { b.disabled = false; }), TAP_GUARD_MS);
    }
    function begin() {
      const n = document.getElementById('aud-name'); if (n) S.name = E.cleanName(n.value);
      const f = document.getElementById('aud-faith'); if (f) S.faith = f.checked;
      markAdult(); track('audit_started');
      const seed = S.fixed != null ? S.fixed : (window.crypto && crypto.getRandomValues) ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now() >>> 0;
      S.run = E.createRun(seed, S.faith); S.old = false; S.react = null; S.interrupt = null; S.interrupts = 0; S.phase = 'question'; save(); paint();
    }
    function choose(qid, o) {
      if (S.phase !== 'question' || !E.answer(P, S.run, qid, o)) return;
      save(); S.react = E.lastReaction(P, S.run);
      if (E.isDone(P, S.run)) {
        const v = E.verdict(P, S.run); track('audit_completed'); saveActivity('character_audit_completed', { verdict: v.title, index: v.index });
        if (calm()) { S.phase = 'verdict'; return paint(); }
        S.phase = 'printing'; paint(); timer = setTimeout(reveal, PRINT_MS); return;
      }
      const live = S.interrupts < MAX_INTERRUPTS ? E.liveContradiction(P, S.run, 7) : null;
      if (live) { S.interrupts++; S.interrupt = live; S.phase = 'interrupt'; }
      paint();
    }
    function chooseBonus(qid, o) {
      if (S.phase !== 'bonus' || !E.answerBonus(P, S.run, qid, o)) return;
      save(); if (E.appeal(P, S.run)) S.phase = 'appeal'; paint();
    }
    function reveal() { clearTimeout(timer); if (S.phase !== 'printing') return; S.phase = 'verdict'; paint(); }

    const base = () => location.origin + location.pathname.replace(/[^/]*$/, '');
    // The ordinary link carries nothing about the player. A witness link carries verdict, scores
    // and the optional nickname after "#", so none of it reaches a server log.
    function spec(v, witness) {
      return {
        game: '2026 Character Audit', title: v.title, sub: `Charge: ${v.charge}`, face: v.face, stamp: 'GUILTY',
        big: `${v.index}/100`, bigLabel: S.name ? `${S.name}’s wahala`.slice(0, 22) : 'Wahala index',
        rows: v.evidence.slice(0, 2).map((x) => ({ k: x.text })).concat(v.items.slice(0, 2).map((t) => ({ k: t.label, v: t.level }))),
        quote: v.contradiction.kind === 'rule' ? v.contradiction.line : v.warning,
        hook: 'Now open YOUR file.', url: base() + 'audit.html' + (witness ? '#vs=' + E.encodeRival(v, S.name) : ''), file: 'character-audit-2026',
        linkOnly: !!witness, note: S.name ? 'This link shows your nickname, verdict and scores. It does not contain your answers.' : 'This link shows your verdict and scores. It does not contain your answers.',
        caption: witness ? `You have been summoned as a witness in my 2026 case.\n\nMy verdict: “${v.title}”, ${v.index}/100 for wahala. Open your own file. Let’s see who is worse.` : E.captionFor(P, v),
        onShare: witness ? null : (via) => track('result_shared', { via }),
      };
    }

    // --- views ---
    const art = (face, cls) => `<div class="aud-art ${cls || ''}">${A.mascot(face)}</div>`;
    const pill = (t) => `<span class="aud-tag">${t}</span>`;
    function rivalBox() {
      if (S.badLink) return `<p class="aud-rival">That summons is damaged, but you can still open your own file.</p>`;
      return S.rival ? `<div class="aud-rival">${A.mascot(S.rival.face, { size: 84 })}<p><b>${esc(S.rival.name)}</b> has summoned you as a witness. Their verdict: <b>${esc(S.rival.title)}</b>, ${S.rival.index}/100. Open your file to see who is worse.</p></div>` : '';
    }
    function start() {
      const resume = S.phase === 'resume';
      return `<main class="shell aud aud-start"><section class="aud-hero"><div class="aud-heroart">${art('judge', 'float')}<span class="aud-stamp s1" aria-hidden="true">CASE OPEN</span></div>
        <div class="aud-herotext">${pill('Year-end special')}<h1 tabindex="-1" data-aud-focus><span>2026</span> Character Audit</h1><p class="aud-lede">Your year. Your receipts. Your wahala.</p>
        <p>Twelve questions about how you really behaved. We compare your statements, find the lies, and print your verdict.</p>${rivalBox()}${S.old ? '<p class="aud-rival">The court has new questions, so your earlier file is closed. Open a fresh one.</p>' : ''}
        ${resume ? `<div class="aud-resume"><p>You left in the middle of question ${S.run.answers.length + 1}. The court noticed.</p><button class="button primary block" data-action="aud-continue">Continue my audit</button><button class="button ghost block" data-action="aud-reset">Start again</button></div>`
          : `<label class="aud-label" for="aud-name">Name on the file <small>(optional, a nickname is fine)</small></label><input id="aud-name" class="aud-input" maxlength="${E.NAME_MAX}" autocomplete="off" placeholder="e.g. Tola the Innocent" value="${esc(S.name)}"><label class="aud-check"><input type="checkbox" id="aud-faith" ${S.faith ? 'checked' : ''}><span>Add one question about faith <small>(optional, private, never scored)</small></span></label><button class="button primary block aud-go" data-action="aud-start">Enter the court</button>`}
        <p class="aud-fine">For adults: by starting you confirm you are 18 or older. This is comedy, not a psychological test. Your answers stay on this device. <a href="privacy.html" target="_blank" rel="noopener">Privacy &amp; data</a></p></div></section></main>`;
    }
    function bar(n, t) { return `<div class="aud-bar" role="progressbar" aria-label="Audit progress" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${n}">${Array.from({ length: t }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`; }
    function question(bonus) {
      const q = bonus ? E.currentBonus(P, S.run) : E.current(P, S.run), r = S.react, first = !bonus && !S.run.answers.length;
      const says = bonus ? (S.run.bonus.length ? 'The judge is writing. Slowly.' : 'You came back. Voluntarily. Interesting.') : r && r.quip ? r.quip : 'Sit down. Do not touch anything. Let’s begin.';
      const back = bonus ? ['aud-tofile', '← Back to my verdict'] : first ? ['aud-exit', '← Leave'] : ['aud-undo', '← Change last answer'];
      return `<main class="shell aud aud-q"><div class="aud-top"><button class="aud-back" data-action="${back[0]}">${back[1]}</button><span>${q.number} / ${q.total}</span></div>${bar(q.number - 1, q.total)}
        <div class="aud-witness">${art(bonus ? 'judge' : r ? r.face : 'sus', 'pop')}<div class="aud-bubble" role="status">${esc(says)}</div></div>
        <section class="aud-file ${q.kind === 'followup' ? 'hot' : ''}"><span class="aud-topic">${bonus ? 'Appeal' : 'Exhibit ' + q.number} · ${esc(q.topic)}</span><div class="aud-prop" aria-hidden="true">${A.prop(q.prop)}</div><h1 tabindex="-1" data-aud-focus>${esc(q.q)}</h1>
        <div class="aud-opts">${q.options.map((o, i) => `<button class="aud-opt" data-guard data-action="${bonus ? 'aud-bonus' : 'aud-answer'}" data-q="${q.id}" data-o="${i}" ${first ? '' : 'disabled'}><b aria-hidden="true">${String.fromCharCode(65 + i)}</b><span>${esc(o)}</span></button>`).join('')}</div></section></main>`;
    }
    function versus(c) { return `<div class="aud-vs"><blockquote><small>First</small>${esc(c.a)}</blockquote><blockquote><small>Then</small>${esc(c.b)}</blockquote></div><p class="aud-line">${esc(c.line)}</p>`; }
    function interrupt() {
      return `<main class="shell aud aud-int"><section class="aud-objection">${art(S.interrupts === 1 ? 'shock' : 'rage', 'shake')}<span class="aud-stamp big" aria-hidden="true">HOLD ON</span><h1 tabindex="-1" data-aud-focus>${S.interrupts === 1 ? 'Something is not adding up.' : 'You are doing it again.'}</h1>${versus(S.interrupt)}<button class="button primary block" data-action="aud-carry">${S.interrupts === 1 ? 'I can explain. Continue.' : 'Just continue.'}</button></section></main>`;
    }
    function printing() { return `<main class="shell aud aud-print"><section role="status">${art('judge', 'shake')}<h1 tabindex="-1" data-aud-focus>Printing your verdict…</h1><div class="aud-printer" aria-hidden="true"><i></i></div><button class="button ghost" data-action="aud-reveal">Skip</button></section></main>`; }
    function comparison(v) {
      if (!S.rival) return '';
      const r = S.rival, c = E.compare(P, v, r), head = c.winner === 'tie' ? 'It is a draw. Both of you should be ashamed.' : c.winner === 'you' ? `You are worse than ${r.name}.` : `${r.name} is worse than you.`;
      const row = (label, a, b) => `<div class="aud-cmp"><span>${esc(label)}</span><div><i style="width:${a}%"></i><b>${a}</b></div><div class="them"><i style="width:${b}%"></i><b>${b}</b></div></div>`;
      return `<section class="aud-block aud-compare"><h2>You vs ${esc(r.name)}</h2><p class="aud-line">${esc(head)}</p><p>${esc(c.joint)}</p><p class="aud-key"><span></span>You <span class="them"></span>${esc(r.name)}</p>${row('Wahala index', v.index, r.index)}${row(c.biggest.label, c.biggest.you, c.biggest.them)}${row(c.closest.label, c.closest.you, c.closest.them)}<p>${esc(r.name)}’s verdict: ${esc(r.title)}.</p></section>`;
    }
    // First screen = verdict + invitation to share. Everything else is one tap or a short scroll away,
    // and none of it depends on sharing.
    function verdict() {
      const v = E.verdict(P, S.run), [call, dare] = E.summonsFor(P, S.run), n = E.recommend(P, S.run), wide = window.matchMedia('(min-width:841px)').matches;
      return `<main class="shell aud aud-verdict"><div class="aud-vgrid"><section class="aud-vhero">
        <div class="aud-vtop"><div class="aud-heroart">${art(v.face, 'float')}</div><div><span class="aud-stamp big thunk" aria-hidden="true">GUILTY</span><p class="aud-case">${S.name ? esc(S.name) + '<br>' : ''}Case ${v.caseNo}</p></div></div>
        <h1 tabindex="-1" data-aud-focus>${esc(v.title)}</h1><p class="aud-charge">${esc(v.charge)}. Wahala index: ${v.index}/100</p><p class="aud-accuse">${esc(v.accusation)}</p>
        <div class="aud-summons"><p><b>${esc(call)}</b> ${esc(dare)}</p><button class="button primary block" data-action="aud-challenge">Summon my friends</button><button class="button pink block" data-action="aud-share" data-to="x">Share my result card</button></div></section>
        <div class="aud-side">${comparison(v)}
        <details class="aud-case-file" ${wide ? 'open' : ''}><summary><span class="shut">Open the full case file</span><span class="opened">Close the case file</span></summary><section class="aud-receipt"><header><strong>WAHALAVERSE</strong><span>Case file · 2026</span></header>
          <h2>Evidence</h2><ol>${v.evidence.map((x) => `<li><small>Q${x.no}</small>${esc(x.text)}</li>`).join('')}</ol>
          ${v.remarks.length ? `<h2>The court also noticed</h2>${v.remarks.map((x) => `<p class="aud-remark">${esc(x)}</p>`).join('')}` : ''}
          <h2>The contradiction</h2>${versus(v.contradiction)}
          <h2>In your defence</h2><p>${esc(v.redeeming)}${v.redeemingProof ? ` <em>On record: ${esc(v.redeemingProof)}</em>` : ''}</p>
          <h2>2027 warning</h2><p class="aud-warn">${esc(v.warning)}</p>
          <h2>How the court counted</h2><dl>${v.items.map((i) => `<div><dt>${esc(i.label)} <small>from Q${i.from.join(', Q')}</small></dt><dd>${i.level}</dd></div>`).join('')}<div class="total"><dt>Wahala index</dt><dd>${v.index}/100</dd></div></dl>
          <p class="aud-how">We compare your answers with somebody who taps at random on the same questions. That person scores about 55. This is a joke with arithmetic, not a test of your personality.${S.run.faith ? ' Your faith question was not scored and is not in this file.' : ''}</p>
          <footer>No refunds. No exchange. Thank you for your behaviour.</footer></section></details>
        <section class="aud-block aud-nextgame"><span class="aud-tag">The court recommends</span><h2>${esc(n.name)}</h2>${n.because ? `<p class="aud-because">We suggest this because of Q${n.no}: ${esc(n.because)}</p>` : ''}<p>${esc(n.why)}</p><button class="button primary block" data-action="aud-play" data-game="${n.game}">Play this next</button><button class="button ghost block" data-action="games-sheet">See all games</button></section>
        ${appealBox()}
        <button class="button ghost block aud-again" data-action="aud-reset">Audit me again</button></div></div></main>`;
    }
    function appealBox() {
      const r = E.appeal(P, S.run);
      if (r) return `<section class="aud-block aud-appeal"><h2>${esc(r.title)}</h2><p>Your 2027 community order: <b>${esc(r.order)}</b> Valid ${esc(r.until)}.</p></section>`;
      return `<section class="aud-block aud-appeal"><h2>Want to appeal?</h2><p>Optional bonus. Three extra questions, then the court gives you a 2027 community order. Your verdict and score will not change.</p><button class="button secondary block" data-action="aud-appeal">${S.run.bonus.length ? 'Continue my appeal' : 'Appeal the judgment'}</button></section>`;
    }
    function appealView() {
      const r = E.appeal(P, S.run);
      return `<main class="shell aud aud-int"><section class="aud-objection">${art('judge', 'shake')}<span class="aud-stamp big" aria-hidden="true">${r.outcome === 'lighter' ? 'REDUCED' : r.outcome === 'same' ? 'NOTED' : 'NO'}</span><h1 tabindex="-1" data-aud-focus>${esc(r.title)}</h1><p class="aud-line">${esc(r.line)}</p><div class="aud-order"><small>2027 community order</small><b>${esc(r.order)}</b><span>Valid ${esc(r.until)}</span></div><button class="button primary block" data-action="aud-tofile">Back to my verdict</button></section></main>`;
    }
    function view() { return ({ start, resume: start, question: () => question(), bonus: () => question(true), appeal: appealView, interrupt, printing, verdict }[S.phase] || start)(); }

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
        case 'aud-challenge': track('witness_invite_clicked'); window.WahalaShare.open(spec(E.verdict(P, S.run), true)); return true;
        case 'aud-appeal': S.phase = 'bonus'; paint(); return true;
        case 'aud-bonus': chooseBonus(t.dataset.q, Number(t.dataset.o)); return true;
        case 'aud-tofile': S.phase = 'verdict'; paint(); return true;
        case 'aud-play': { const page = t.dataset.game.split(':')[0]; track('another_game_opened', { game: page === 'survive' ? 'survive2' : page }); openGame(t.dataset.game); return true; }
        default: return false;
      }
    }
    return { view, handle, enter, leave, _spec: () => spec(E.verdict(P, S.run)) };
  }
  window.WahalaAuditUI = { create };
})();
