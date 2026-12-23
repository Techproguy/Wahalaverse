/* WahalaVerse — Character Audit ENGINE. Pure, deterministic, no DOM / network / clock.
   Same seed + same answers => same questions, contradictions and verdict, always.
   A run is plain data ({v, seed, faith, answers:[{q,o}], bonus:[{q,o}]}); everything else is
   derived from it, so it can be saved, resumed and tested trivially.

   Flow: pack.plan, always 12 questions: 4 common anchors, 6 random themed questions and
   2 follow-ups chosen from the player's own answers. Exposes window.WahalaAudit / module.exports. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WahalaAudit = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DIMS = ['G', 'D', 'M', 'F', 'L', 'Y', 'A', 'E'];
  const GOOD = { G: 1, Y: 1 };
  const NAME_MAX = 24;

  // "G-3 E1" -> {G:-3,E:1}
  function parseW(s) {
    const w = {};
    String(s || '').split(' ').filter(Boolean).forEach((t) => { w[t[0]] = Number(t.slice(1)); });
    return w;
  }
  const words = (s) => String(s || '').split(' ').filter(Boolean);
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function hash(str) { // FNV-1a + avalanche (raw FNV low bits are correlated across similar keys)
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
    return h >>> 0;
  }

  // --- pack index (parsed once per pack) ---
  const cache = new WeakMap();
  function index(pack) {
    if (cache.has(pack)) return cache.get(pack);
    const byId = {};
    const add = (q, kind) => {
      const options = q.a.map(([text, w, tags, face, receipt, quip]) => ({ text, w: parseW(w), tags: words(tags), face, receipt, quip }));
      const stats = {};
      DIMS.forEach((d) => {
        const xs = options.map((o) => o.w[d] || 0), mean = xs.reduce((a, b) => a + b, 0) / xs.length;
        stats[d] = { mean, variance: xs.reduce((a, x) => a + (x - mean) ** 2, 0) / xs.length };
      });
      byId[q.id] = { id: q.id, kind, theme: q.theme, topic: pack.themes[q.theme].label, prop: pack.themes[q.theme].prop, q: q.q, options, stats, when: words(q.when), prio: q.prio || 0 };
    };
    pack.questions.forEach((q) => add(q, 'core'));
    pack.followups.forEach((q) => add(q, 'followup'));
    pack.wildcards.forEach((q) => add(q, 'wildcard'));
    add(pack.plea, 'plea');
    const archetypes = pack.archetypes.map((a) => Object.assign({}, a, { vec: parseW(a.v), tagList: words(a.tags) }));
    const ix = { byId, archetypes, total: pack.plan.length };
    cache.set(pack, ix);
    return ix;
  }

  // faith: true only when the player switched the optional faith question on.
  function createRun(seed, faith) { return { v: 2, seed: (Number(seed) || 0) >>> 0, faith: faith === true, answers: [], bonus: [] }; }
  const total = (pack) => index(pack).total;
  const picked = (pack, a) => index(pack).byId[a.q].options[a.o];

  // --- question selection -----------------------------------------------------------
  const pick = (list, key) => list[hash(key) % list.length].id;
  const fromThemes = (pack, themes) => pack.questions.filter((q) => words(themes).includes(q.theme));
  function nextId(pack, run) {
    const n = run.answers.length, step = pack.plan[n];
    if (!step) return null;
    if (step.ask) return step.ask;
    if (step.follow) return followId(pack, run);
    const anchors = pack.plan.map((p) => p.ask);
    const pool = fromThemes(pack, step.faith && run.faith ? 'faith' : step.from).filter((q) => !anchors.includes(q.id));
    return pick(pool, run.seed + ':' + n);
  }
  // Follow-ups compete on priority, how recent the provoking answer is, and a seeded nudge so
  // two people with similar answers do not always get the same one. Wildcards are always
  // eligible at low priority, which also guarantees there is something to ask.
  function followId(pack, run) {
    const ix = index(pack), asked = new Set(run.answers.map((a) => a.q)), lastIdx = {};
    run.answers.forEach((a, i) => picked(pack, a).tags.forEach((t) => { lastIdx[t] = i; }));
    let best = null;
    pack.followups.concat(pack.wildcards).forEach((f) => {
      const q = ix.byId[f.id];
      if (asked.has(q.id)) return;
      const hits = q.when.filter((t) => t in lastIdx).map((t) => lastIdx[t]);
      if (q.kind === 'followup' && !hits.length) return;
      const s = (hits.length ? q.prio * 6 + Math.max(...hits) * 3 : 34) + hash(run.seed + ':' + run.answers.length + q.id) % 20;
      if (!best || s > best.s) best = { s, id: q.id };
    });
    return best.id;
  }
  function current(pack, run) {
    const qid = nextId(pack, run);
    if (!qid) return null;
    const q = index(pack).byId[qid];
    return { id: q.id, kind: q.kind, theme: q.theme, topic: q.topic, prop: q.prop, q: q.q, number: run.answers.length + 1, total: total(pack),
      options: q.options.map((o) => o.text) };
  }
  function answer(pack, run, qid, o) {
    const cur = nextId(pack, run);
    if (!cur || cur !== qid) return false;              // stale / duplicate tap
    if (!Number.isInteger(o) || !index(pack).byId[qid].options[o]) return false;
    run.answers.push({ q: qid, o });
    return true;
  }
  const undo = (run) => { run.answers.pop(); return run; };
  const isDone = (pack, run) => run.answers.length >= total(pack);
  function lastReaction(pack, run) {
    const a = run.answers[run.answers.length - 1];
    if (!a) return null;
    const o = picked(pack, a);
    return { face: o.face, quip: o.quip };
  }

  // Rebuild a saved run by replaying it; anything that does not replay exactly is rejected.
  function restore(pack, raw) {
    if (!raw || raw.v !== 2 || !Array.isArray(raw.answers) || raw.answers.length > total(pack)) return null;
    const run = createRun(raw.seed, raw.faith);
    for (const a of raw.answers) if (!a || !answer(pack, run, a.q, a.o)) return null;
    if (Array.isArray(raw.bonus)) for (const a of raw.bonus) if (!a || !answerBonus(pack, run, a.q, a.o)) { run.bonus = []; break; }
    return run;
  }

  // --- the optional appeal: extra questions AFTER the verdict. It never touches run.answers,
  // so the verdict, index and card cannot change. ------------------------------------------
  function bonusIds(pack, run) {
    const asked = new Set(run.answers.map((a) => a.q)), used = new Set();
    return pack.questions.filter((q) => !asked.has(q.id) && !['claim', 'faith'].includes(q.theme))
      .sort((a, b) => hash(run.seed + ':b' + a.id) - hash(run.seed + ':b' + b.id))
      .filter((q) => !used.has(q.theme) && used.add(q.theme)).slice(0, pack.appeal.count).map((q) => q.id);
  }
  function currentBonus(pack, run) {
    if (!isDone(pack, run)) return null;
    const id = bonusIds(pack, run)[run.bonus.length];
    if (!id) return null;
    const q = index(pack).byId[id];
    return { id, kind: 'bonus', theme: q.theme, topic: q.topic, prop: q.prop, q: q.q, number: run.bonus.length + 1, total: pack.appeal.count, options: q.options.map((o) => o.text) };
  }
  function answerBonus(pack, run, qid, o) {
    const cur = currentBonus(pack, run);
    if (!cur || cur.id !== qid || !Number.isInteger(o) || !cur.options[o]) return false;
    run.bonus.push({ q: qid, o });
    return true;
  }
  function appeal(pack, run) {
    if (!isDone(pack, run) || run.bonus.length < pack.appeal.count) return null;
    let sum = 0, variance = 0;
    run.bonus.forEach((a) => {
      const gs = index(pack).byId[a.q].options.map(guilt), mean = gs.reduce((x, y) => x + y, 0) / gs.length;
      sum += gs[a.o] - mean; variance += gs.reduce((x, y) => x + (y - mean) ** 2, 0) / gs.length;
    });
    const s = variance > 0 ? sum / Math.sqrt(variance) : 0, z = traits(pack, run);
    // The order targets the trait that hurt them most in the main audit.
    const worst = DIMS.slice().sort((a, b) => z[b] * (GOOD[b] ? -1 : 1) - z[a] * (GOOD[a] ? -1 : 1))[0];
    const outcome = s < -0.45 ? 'lighter' : s > 0.45 ? 'heavier' : 'same';
    return Object.assign({ outcome, trait: worst, order: pack.appeal.orders[worst] }, pack.appeal.outcomes[outcome]);
  }

  // --- what to play next: the rule with the most hits, with the player's answer as the reason.
  function recommend(pack, run) {
    if (!isDone(pack, run)) return null;
    const mine = run.answers.map((a, i) => ({ no: i + 1, o: picked(pack, a) }));
    const scored = pack.next.map((r) => {
      const when = words(r.when), hits = mine.filter((m) => m.o.tags.some((t) => when.includes(t)));
      return { r, hits, s: hits.length ? hits.length + (hash(run.seed + r.game) % 100) / 100 : 0 };
    }).filter((x) => x.s).sort((a, b) => b.s - a.s);
    if (!scored.length) { const r = pack.next.find((n) => n.game === 'create'); return { game: r.game, name: r.name, why: r.why, because: '' }; }
    const { r, hits } = scored[0], h = hits[hits.length - 1];
    return { game: r.game, name: r.name, why: r.why, because: h.o.receipt, no: h.no };
  }

  // --- contradictions ----------------------------------------------------------------
  function contradictions(pack, run) {
    const at = {};
    run.answers.forEach((a, i) => picked(pack, a).tags.forEach((t) => { if (!(t in at)) at[t] = i; }));
    const out = [];
    pack.contradictions.forEach(([x, y, prio, line], k) => {
      if (!(x in at) || !(y in at) || at[x] === at[y]) return;
      const [i, j] = at[x] < at[y] ? [at[x], at[y]] : [at[y], at[x]];
      out.push({ prio, k, line, a: picked(pack, run.answers[i]).receipt, b: picked(pack, run.answers[j]).receipt, at: j });
    });
    return out.sort((p, q) => q.prio - p.prio || p.k - q.k);
  }
  // A contradiction completed by the most recent answer (used for the live interruption).
  function liveContradiction(pack, run, minPrio) {
    const last = run.answers.length - 1;
    return contradictions(pack, run).find((c) => c.at === last && c.prio >= (minPrio || 0)) || null;
  }
  const scoredQ = (pack, a) => index(pack).byId[a.q].theme !== 'faith';
  function guilt(o) { return DIMS.reduce((s, d) => s + (o.w[d] || 0) * (GOOD[d] ? -1 : 1), 0); }
  function mainContradiction(pack, run) {
    const list = contradictions(pack, run);
    if (list.length) return Object.assign({ kind: 'rule' }, list[0]);
    // No written rule matched: put their best answer beside their worst one.
    const os = run.answers.filter((a) => scoredQ(pack, a)).map((a) => picked(pack, a));
    let hi = 0, lo = 0;
    os.forEach((o, i) => { if (guilt(o) > guilt(os[hi])) hi = i; if (guilt(o) < guilt(os[lo])) lo = i; });
    if (hi === lo) hi = lo === 0 ? 1 : 0;
    return { kind: 'tension', prio: 0, a: os[lo].receipt, b: os[hi].receipt,
      line: 'Both of these people are you. The court needs you to choose one.' };
  }

  // --- scoring -------------------------------------------------------------------------
  // Each trait becomes a z-score against "someone answering these same questions at random",
  // so nobody is penalised for which questions they were asked.
  function traits(pack, run) {
    const ix = index(pack), z = {};
    DIMS.forEach((d) => {
      let sum = 0, mean = 0, variance = 0;
      run.answers.forEach((a) => {
        const q = ix.byId[a.q];
        sum += q.options[a.o].w[d] || 0; mean += q.stats[d].mean; variance += q.stats[d].variance;
      });
      z[d] = variance > 0 ? clamp((sum - mean) / Math.sqrt(variance), -2.5, 2.5) : 0;
    });
    return z;
  }
  const pct = (z) => Math.round(clamp(50 + z * 19, 3, 99));
  const level = (p) => (p >= 80 ? 'Very high' : p >= 62 ? 'High' : p <= 20 ? 'Very low' : p <= 38 ? 'Low' : 'Normal');
  function sources(pack, run, d, z) {
    return run.answers.map((a, i) => { const q = index(pack).byId[a.q]; return { no: i + 1, x: (q.options[a.o].w[d] || 0) - q.stats[d].mean, w: q.options[a.o].w[d] || 0 }; })
      .filter((e) => e.w && e.x * z > 0).sort((a, b) => Math.abs(b.x) - Math.abs(a.x)).slice(0, 3).map((e) => e.no).sort((a, b) => a - b);
  }
  function wahalaIndex(z) {
    const s = DIMS.reduce((t, d) => t + z[d] * (GOOD[d] ? -1 : 1), 0) / Math.sqrt(DIMS.length);
    return Math.round(clamp(55 + s * 19, 4, 99));
  }
  function rank(pack, run) {
    const z = traits(pack, run), tags = new Set();
    run.answers.forEach((a) => picked(pack, a).tags.forEach((t) => tags.add(t)));
    const zn = Math.sqrt(DIMS.reduce((s, d) => s + z[d] * z[d], 0)) || 1;
    return index(pack).archetypes.map((arch, i) => {
      const vn = Math.sqrt(DIMS.reduce((s, d) => s + (arch.vec[d] || 0) ** 2, 0));
      const cos = DIMS.reduce((s, d) => s + z[d] * (arch.vec[d] || 0), 0) / (zn * vn);
      const hits = arch.tagList.filter((t) => tags.has(t)).length;
      return { arch, i, score: cos + 0.16 * Math.min(hits, 3) + (pack.bias[arch.id] || 0) };
    }).sort((a, b) => b.score - a.score || a.i - b.i);
  }

  // --- the verdict -----------------------------------------------------------------------
  function verdict(pack, run) {
    if (!isDone(pack, run)) return null;
    const z = traits(pack, run), arch = rank(pack, run)[0].arch;
    const contradiction = mainContradiction(pack, run);
    // Redeeming detail: the good thing they told us about 2026, else their kindest answer.
    const os = run.answers.map((a) => picked(pack, a));
    const kind = os.slice().reverse().find((o) => o.tags.includes('good')) || os.filter((o) => guilt(o) <= -2 && !o.tags.some((t) => /^(claim|plea)_/.test(t)))
      .sort((a, b) => guilt(a) - guilt(b))[0];
    // Evidence = the player's own answers that point hardest at this archetype.
    const evidence = run.answers.map((a, i) => {
      const o = picked(pack, a);
      const fit = DIMS.reduce((s, d) => s + (o.w[d] || 0) * (arch.vec[d] || 0), 0);
      const len = (w) => Math.sqrt(DIMS.reduce((s, d) => s + (w[d] || 0) ** 2, 0)) || 1;
      const tagHit = o.tags.filter((t) => arch.tagList.includes(t)).length;
      return { i, no: i + 1, q: a.q, text: o.receipt, score: fit * fit / (len(o.w) * len(arch.vec)) * Math.sign(fit) + tagHit * 5 }; // on-topic answers beat ones that only touch the charge
    }).filter((x) => x.q !== 'plea' && scoredQ(pack, run.answers[x.i])).sort((a, b) => b.score - a.score || a.i - b.i);
    // Do not print the same line twice on one card: prefer evidence the contradiction didn't use.
    const fresh = evidence.filter((x) => x.text !== contradiction.a && x.text !== contradiction.b && !(kind && x.text === kind.receipt));
    const top = fresh.slice(0, 3).sort((a, b) => a.i - b.i).map(({ no, text }) => ({ no, text }));
    // Remarks written for this verdict that only appear when the player's answers earn them.
    const mine = new Set(os.flatMap((o) => o.tags)), remarks = arch.notes.filter(([t]) => mine.has(t)).map(([, text]) => text);
    // Each trait line names the answers that produced it. A trait that only looks high because of
    // what the player did NOT pick has no answer to show, so it is left out.
    const line = DIMS.map((d) => ({ d, label: pack.traits[d].label, pct: pct(z[d]), dist: Math.abs(z[d]), from: sources(pack, run, d, z[d]) }))
      .filter((t) => t.from.length).sort((a, b) => b.dist - a.dist).slice(0, 5).sort((a, b) => b.pct - a.pct).map(({ d, label, pct, from }) => ({ d, label, pct, from, level: level(pct) }));
    return {
      id: arch.id, title: arch.title, charge: arch.charge, face: arch.face, accusation: arch.accuse,
      remarks, evidence: top, contradiction,
      redeeming: arch.redeem, redeemingProof: kind ? kind.receipt : '',
      warning: arch.warn, caption: arch.caption, items: line, index: wahalaIndex(z),
      traits: DIMS.map((d) => pct(z[d])), caseNo: caseNo(run),
    };
  }
  function caseNo(run) {
    return 'WV-' + (hash(run.seed + run.answers.map((a) => a.q + a.o).join('|')) % 46656).toString(36).toUpperCase().padStart(3, '0') + '-' + run.answers.reduce((s, a) => s + a.o, 0);
  }

  // --- compare link: verdict id + 8 trait percentages + optional nickname. NO answers. ---
  function cleanName(s) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim(); }
  function b64(s) {
    const bin = Array.from(new TextEncoder().encode(s), (b) => String.fromCharCode(b)).join('');
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64(t) {
    const bin = atob(t.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }
  function encodeRival(v, name) { return b64(JSON.stringify([1, v.id, v.index, v.traits, cleanName(name)])); }
  function decodeRival(pack, token) {
    try {
      if (typeof token !== 'string' || token.length > 400 || !/^[\w-]+$/.test(token)) return null;
      const [ver, id, idx, tr, name] = JSON.parse(unb64(token));
      const arch = pack.archetypes.find((a) => a.id === id);
      const ok = (n) => Number.isInteger(n) && n >= 0 && n <= 100;
      if (ver !== 1 || !arch || !ok(idx) || !Array.isArray(tr) || tr.length !== DIMS.length || !tr.every(ok)) return null;
      return { id, title: arch.title, face: arch.face, index: idx, traits: tr, name: cleanName(name) || 'Your friend' };
    } catch (_) { return null; }
  }
  function compare(pack, v, rival) {
    const gaps = DIMS.map((d, i) => ({ label: pack.traits[d].label, you: v.traits[i], them: rival.traits[i], gap: Math.abs(v.traits[i] - rival.traits[i]) })).sort((a, b) => b.gap - a.gap);
    const diff = v.index - rival.index, avg = (v.index + rival.index) / 2;
    const spread = gaps.reduce((s, g) => s + g.gap, 0) / gaps.length;
    const winner = Math.abs(diff) < 4 ? 'tie' : diff > 0 ? 'you' : 'them';
    const joint = v.id === rival.id ? 'Same offence. Same cell. Same mattress.'
      : spread <= 19 ? 'You two are the same person with different ringtones.'
      : avg >= 66 ? 'Do not leave these two alone with a phone.'
      : avg <= 42 ? 'Two well-behaved people. Very boring group chat.'
      : 'One brings the wahala. The other one holds its bag.';
    return { winner, diff: Math.abs(diff), joint, biggest: gaps[0], closest: gaps[gaps.length - 1] };
  }

  // X counts every URL as 23, and emoji / non-Latin characters as 2. (Weighted-length rules.)
  function xLength(text) {
    let n = 0;
    const s = String(text).replace(/https?:\/\/\S+/g, () => { n += 23; return ''; });
    for (const ch of s) {
      const c = ch.codePointAt(0);
      n += (c <= 0x10ff || (c >= 0x2000 && c <= 0x200d) || (c >= 0x2010 && c <= 0x201f) || (c >= 0x2032 && c <= 0x2037)) ? 1 : 2;
    }
    return n;
  }
  const summonsFor = (pack, run) => pack.summons[hash('s' + run.seed) % pack.summons.length];
  function captionFor(pack, v) { return `${v.caption}\n\n${pack.hashtag}`; }

  return { DIMS, NAME_MAX, createRun, current, answer, undo, isDone, total, restore, lastReaction, contradictions,
    liveContradiction, traits, rank, verdict, level, currentBonus, answerBonus, appeal, recommend, encodeRival, decodeRival, compare, cleanName, xLength, captionFor, summonsFor };
});
