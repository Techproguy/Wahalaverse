/* WahalaVerse — Character Audit ENGINE. Pure, deterministic, no DOM / network / clock.
   Same seed + same answers => same questions, contradictions and verdict, always.
   A run is plain data ({v, seed, answers:[{q,o}]}); everything else is derived from it, so
   it can be saved, resumed and tested trivially.

   Flow: 7 core questions, 2 follow-ups unlocked by earlier answers, 1 wildcard,
   1 plea = always 11 questions. Exposes window.WahalaAudit / module.exports. */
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
      byId[q.id] = { id: q.id, kind, topic: q.topic, q: q.q, options, stats, when: words(q.when), prio: q.prio || 0 };
    };
    pack.core.forEach((s) => s.variants.forEach((v) => add(Object.assign({ topic: s.topic }, v), 'core')));
    pack.followups.forEach((q) => add(q, 'followup'));
    pack.wildcards.forEach((q) => add(q, 'wildcard'));
    add(pack.plea, 'plea');
    const archetypes = pack.archetypes.map((a) => Object.assign({}, a, { vec: parseW(a.v), tagList: words(a.tags) }));
    const ix = { byId, archetypes, total: pack.core.length + pack.adaptiveCount + 1 };
    cache.set(pack, ix);
    return ix;
  }

  function createRun(seed) { return { v: 1, seed: (Number(seed) || 0) >>> 0, answers: [] }; }
  const total = (pack) => index(pack).total;
  const picked = (pack, a) => index(pack).byId[a.q].options[a.o];

  // --- question selection -----------------------------------------------------------
  // Adaptive questions sit after core 3, 5 and 7, so a follow-up lands close to the answer
  // that provoked it but the topics still keep moving.
  const ADAPT_AFTER = [3, 5, 7];
  function nextId(pack, run) {
    const ix = index(pack), n = run.answers.length;
    if (n >= ix.total) return null;
    if (n === ix.total - 1) return 'plea';
    const kinds = run.answers.map((a) => ix.byId[a.q].kind);
    const nCore = kinds.filter((k) => k === 'core').length, nAdapt = n - nCore;
    const due = ADAPT_AFTER.filter((x) => nCore >= x).length;
    if (nAdapt < Math.min(due, pack.adaptiveCount)) return adaptiveId(pack, run, nAdapt);
    const slot = pack.core[nCore];
    return slot.variants[hash(run.seed + ':' + slot.slot) % slot.variants.length].id;
  }
  function adaptiveId(pack, run, nAdapt) {
    const ix = index(pack), asked = new Set(run.answers.map((a) => a.q));
    // recency: the newest answer carrying the trigger tag wins ties on priority.
    const lastIdx = {};
    run.answers.forEach((a, i) => picked(pack, a).tags.forEach((t) => { lastIdx[t] = i; }));
    let best = null;
    pack.followups.forEach((f) => {
      const q = ix.byId[f.id];
      if (asked.has(q.id)) return;
      const hits = q.when.filter((t) => t in lastIdx).map((t) => lastIdx[t]);
      if (!hits.length) return;
      const s = q.prio * 10 + Math.max(...hits);
      if (!best || s > best.s) best = { s, id: q.id };
    });
    // The last adaptive slot is always a wildcard, so every audit covers questionable decisions
    // or self-awareness even when follow-ups are available.
    if (best && nAdapt < pack.adaptiveCount - 1) return best.id;
    const pool = pack.wildcards.filter((w) => !asked.has(w.id));
    return pool[hash(run.seed + ':w' + run.answers.length) % pool.length].id;
  }
  function current(pack, run) {
    const qid = nextId(pack, run);
    if (!qid) return null;
    const q = index(pack).byId[qid];
    return { id: q.id, kind: q.kind, topic: q.topic, q: q.q, number: run.answers.length + 1, total: total(pack),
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
    return { face: o.face, quip: o.quip, receipt: o.receipt };
  }

  // Rebuild a saved run by replaying it; anything that does not replay exactly is rejected.
  function restore(pack, raw) {
    if (!raw || raw.v !== 1 || !Array.isArray(raw.answers) || raw.answers.length > total(pack)) return null;
    const run = createRun(raw.seed);
    for (const a of raw.answers) if (!a || !answer(pack, run, a.q, a.o)) return null;
    return run;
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
  function guilt(o) { return DIMS.reduce((s, d) => s + (o.w[d] || 0) * (GOOD[d] ? -1 : 1), 0); }
  function mainContradiction(pack, run) {
    const list = contradictions(pack, run);
    if (list.length) return Object.assign({ kind: 'rule' }, list[0]);
    // No written rule matched: put their best answer beside their worst one.
    const os = run.answers.map((a) => picked(pack, a));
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
    // Evidence = the player's own answers that point hardest at this archetype.
    const evidence = run.answers.map((a, i) => {
      const o = picked(pack, a);
      const fit = DIMS.reduce((s, d) => s + (o.w[d] || 0) * (arch.vec[d] || 0), 0);
      const tagHit = o.tags.filter((t) => arch.tagList.includes(t)).length;
      return { i, no: i + 1, q: a.q, text: o.receipt, score: fit + tagHit * 5 };
    }).filter((x) => x.q !== 'plea').sort((a, b) => b.score - a.score || a.i - b.i);
    // Do not print the same line twice on one card: prefer evidence the contradiction didn't use.
    const fresh = evidence.filter((x) => x.text !== contradiction.a && x.text !== contradiction.b);
    const top = fresh.slice(0, 3).sort((a, b) => a.i - b.i).map(({ no, text }) => ({ no, text }));
    // Aggravating circumstance = strongest bad trait that is NOT already the archetype's own.
    const extra = DIMS.filter((d) => !((arch.vec[d] || 0) > 0)).sort((a, b) => z[b] - z[a])[0];
    // Redeeming detail: their kindest actual answer, if they gave one.
    const kind = run.answers.map((a) => picked(pack, a)).filter((o) => guilt(o) <= -2 && !o.tags.some((t) => /^(claim|plea)_/.test(t)))
      .sort((a, b) => guilt(a) - guilt(b))[0];
    const line = DIMS.map((d) => ({ d, label: pack.traits[d].label, pct: pct(z[d]), dist: Math.abs(z[d]) }))
      .sort((a, b) => b.dist - a.dist).slice(0, 5).sort((a, b) => b.pct - a.pct).map(({ d, label, pct }) => ({ d, label, pct }));
    return {
      id: arch.id, title: arch.title, charge: arch.charge, face: arch.face, accusation: arch.accuse,
      aggravating: pack.traits[extra].aggravated, evidence: top, contradiction,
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
    const likeness = Math.round(clamp(100 - gaps.reduce((s, g) => s + g.gap, 0) / gaps.length * 1.6, 1, 99));
    const winner = Math.abs(diff) < 4 ? 'tie' : diff > 0 ? 'you' : 'them';
    const joint = v.id === rival.id ? 'Same offence. Same cell. Same mattress.'
      : likeness >= 70 ? 'You two are the same person with different ringtones.'
      : avg >= 66 ? 'Do not leave these two alone with a phone.'
      : avg <= 42 ? 'Two well-behaved people. Very boring group chat.'
      : 'One brings the wahala. The other one holds its bag.';
    return { winner, diff: Math.abs(diff), likeness, joint, biggest: gaps[0], closest: gaps[gaps.length - 1] };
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
  function captionFor(pack, v) { return `${v.caption}\n\n${pack.hashtag}`; }

  return { DIMS, NAME_MAX, createRun, current, answer, undo, isDone, total, restore, lastReaction, contradictions,
    liveContradiction, traits, rank, verdict, encodeRival, decodeRival, compare, cleanName, xLength, captionFor };
});
