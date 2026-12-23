// Character Audit — engine + content-pack guarantees (deterministic; no DOM).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('../audit-engine.js');
const P = require('../audit-pack-2026.js');
const { play, dist } = require('../scripts/audit-balance.js');

const RUNS = Array.from({ length: 3000 }, (_, i) => play(i + 50000));
const allQ = [...P.questions, ...P.followups, ...P.wildcards, P.plea];
// Answer by tag preference: for each question pick the first option carrying a wanted tag.
function playTags(seed, want) {
  const run = E.createRun(seed); let q;
  while ((q = E.current(P, run))) {
    const def = allQ.find((x) => x.id === q.id);
    const o = def.a.findIndex((a) => a[2].split(' ').some((t) => want.includes(t)));
    E.answer(P, run, q.id, Math.max(0, o));
  }
  return run;
}

const theme = (id) => allQ.find((q) => q.id === id).theme;

test('pool is 35–50 questions covering every theme in the brief', () => {
  assert.ok(allQ.length >= 35 && allQ.length <= 50, String(allQ.length));
  for (const t of ['internet', 'embarrass', 'love', 'give', 'conflict', 'promise', 'win', 'faith']) assert.ok(P.questions.some((q) => q.theme === t), t);
});

test('every audit is 12 questions, no repeats: 4 common anchors, 6 themed, 2 follow-ups', () => {
  for (const r of RUNS) {
    const ids = r.answers.map((a) => a.q);
    assert.equal(ids.length, 12); assert.equal(new Set(ids).size, 12);
    assert.deepEqual([ids[0], ids[2], ids[5], ids[11]], ['claim', 'onmyway', 'wrong', 'plea']);
    assert.deepEqual([1, 4, 6, 7, 10].map((i) => theme(ids[i])), ['give', 'internet', 'love', 'embarrass', 'win']);
    assert.equal(ids.filter((i) => theme(i) === 'cross').length, 2);
  }
  // every question in the pool can actually be asked
  const seen = new Set(RUNS.flatMap((r) => r.answers.map((a) => a.q)));
  assert.deepEqual(allQ.filter((q) => q.theme !== 'faith' && !seen.has(q.id)).map((q) => q.id), []);
});

test('FAIRNESS: which random question you get does not move your score', () => {
  const by = {}; let sum = 0;
  RUNS.forEach((r) => { const v = E.verdict(P, r).index; sum += v; r.answers.forEach((a) => (by[a.q] = by[a.q] || []).push(v)); });
  const mean = sum / RUNS.length;
  P.questions.filter((q) => q.theme !== 'faith').forEach((q) => { const m = by[q.id].reduce((a, b) => a + b) / by[q.id].length; assert.ok(Math.abs(m - mean) < 4, `${q.id} ${m.toFixed(1)} vs ${mean.toFixed(1)}`); });
});

test('FAIRNESS: the same behaviour scores the same on 500 different routes', () => {
  const g = (a) => a[1].split(' ').filter(Boolean).reduce((s, t) => s + Number(t.slice(1)) * (/[GY]/.test(t[0]) ? -1 : 1), 0);
  const index = (want, seed, faith) => { const run = E.createRun(seed * 991, faith); let q; while ((q = E.current(P, run))) { const gs = allQ.find((x) => x.id === q.id).a.map(g); E.answer(P, run, q.id, gs.indexOf(want(...gs))); } return E.verdict(P, run).index; };
  for (let s = 0; s < 500; s++) for (const faith of [false, true]) { assert.ok(index(Math.max, s, faith) >= 90); assert.ok(index(Math.min, s, faith) <= 10); }
});

test('faith: only asked when switched on; never scored, quoted, or used in any output', () => {
  assert.ok(RUNS.every((r) => r.answers.every((a) => theme(a.q) !== 'faith')));
  for (const q of P.questions.filter((x) => x.theme === 'faith')) { assert.ok(q.a.every((a) => a[1] === '' && a[2] === '')); assert.match(q.a[3][0], /private|myself/); }
  for (let s = 0; s < 400; s++) {
    const outs = [0, 1, 2, 3].map((pick) => { const run = E.createRun(s, true); let q; while ((q = E.current(P, run))) E.answer(P, run, q.id, q.theme === 'faith' ? pick : (s + run.answers.length) % 4);
      assert.equal(theme(run.answers[8].q), 'faith'); const v = E.verdict(P, run); delete v.caseNo; assert.ok(!JSON.stringify([v, E.recommend(P, run)]).includes('Private (')); return JSON.stringify([v, E.recommend(P, run)]); });
    assert.equal(new Set(outs).size, 1, 'a faith answer changes nothing');
  }
});

test('scores are traceable: every trait shown names the answers behind it', () => {
  RUNS.forEach((r) => { const v = E.verdict(P, r); assert.ok(v.items.length >= 3); v.items.forEach((i) => { assert.ok(i.from.length); i.from.forEach((n) => { const w = allQ.find((q) => q.id === r.answers[n - 1].q).a[r.answers[n - 1].o][1]; assert.ok(w.includes(i.d)); }); }); });
});

test('conditional remarks appear only when the player’s own answers earn them; all are reachable', () => {
  const seen = new Set(), runs = RUNS.concat(Array.from({ length: 9000 }, (_, i) => play(i + 300000)));
  runs.forEach((r) => { const v = E.verdict(P, r), a = P.archetypes.find((x) => x.id === v.id), tags = r.answers.flatMap((x) => allQ.find((q) => q.id === x.q).a[x.o][2].split(' '));
    v.remarks.forEach((t) => { seen.add(t); assert.ok(tags.includes(a.notes.find((n) => n[1] === t)[0])); }); });
  assert.deepEqual(P.archetypes.flatMap((a) => a.notes.map((n) => n[1])).filter((t) => !seen.has(t)), []);
});

test('recommendation: always an existing game, justified by one of the player’s answers', () => {
  const ok = ['survive:payday', 'survive:hustle', 'survive:campus', 'sim', 'atl:founder', 'atl:ceo', 'atl:billionaire', 'atl:political', 'atl:afrobeats', 'create', 'create-custom'], got = {};
  RUNS.forEach((r) => { const n = E.recommend(P, r); got[n.game] = (got[n.game] || 0) + 1; if (n.because) assert.equal(allQ.find((q) => q.id === r.answers[n.no - 1].q).a[r.answers[n.no - 1].o][4], n.because); });
  assert.deepEqual(Object.keys(got).sort(), ok.slice().sort()); // every game gets recommended to somebody
  Object.entries(got).forEach(([g, n]) => assert.ok(n / RUNS.length < 0.3, g));
});

test('appeal: 3 unseen questions, optional, and it cannot change the verdict', () => {
  const outcomes = new Set();
  RUNS.slice(0, 400).forEach((r, i) => {
    const run = E.restore(P, JSON.parse(JSON.stringify(r))), before = JSON.stringify(E.verdict(P, run)), asked = new Set(run.answers.map((a) => a.q));
    let q, n = 0; while ((q = E.currentBonus(P, run))) { assert.ok(!asked.has(q.id)); assert.notEqual(q.theme, 'faith'); asked.add(q.id); E.answerBonus(P, run, q.id, (i + n++) % 4); }
    assert.equal(n, 3); outcomes.add(E.appeal(P, run).outcome); assert.equal(JSON.stringify(E.verdict(P, run)), before);
    assert.deepEqual(E.appeal(P, E.restore(P, JSON.parse(JSON.stringify(run)))), E.appeal(P, run));
  });
  assert.equal(outcomes.size, 3);
  assert.equal(E.currentBonus(P, E.createRun(1)), null);
});

test('events: switched off, and only the closed list can ever form a payload', () => {
  const V = require('../audit-events.js');
  assert.equal(V.ENABLED, false);
  assert.deepEqual(Object.keys(V.SPEC), ['audit_started', 'audit_completed', 'result_shared', 'witness_invite_clicked', 'another_game_opened']);
  assert.deepEqual(V.build('another_game_opened', { game: 'atl' }), { event: 'another_game_opened', game: 'atl' });
  for (const [n, p] of [['audit_completed', { verdict: 'ghost' }], ['audit_started', { name: 'Tola' }], ['another_game_opened', { game: 'Tola' }], ['result_shared', {}], ['result_shared', { via: 'x', name: 'Tola' }], ['page_view', {}], ['constructor', {}], ['toString', {}]]) assert.equal(V.build(n, p), null, n);
  assert.equal(V.track('audit_started'), false);
  assert.ok(!/fetch|sendBeacon|XMLHttp|localStorage|cookie/.test(require('fs').readFileSync(require.resolve('../audit-events.js'), 'utf8')));
});

test('adaptive: a follow-up is only asked after an answer that unlocks it', () => {
  for (const r of RUNS.slice(0, 1000)) r.answers.forEach((a, i) => {
    const f = P.followups.find((x) => x.id === a.q); if (!f) return;
    const before = r.answers.slice(0, i).flatMap((b) => allQ.find((x) => x.id === b.q).a[b.o][2].split(' '));
    assert.ok(f.when.split(' ').some((t) => before.includes(t)), a.q);
  });
});

test('deterministic: same seed + answers replay to an identical verdict; restore round-trips JSON', () => {
  for (const r of RUNS.slice(0, 200)) {
    const back = E.restore(P, JSON.parse(JSON.stringify(r)));
    assert.deepEqual(E.verdict(P, back), E.verdict(P, r));
  }
});

test('changing answers changes the verdict (not random, not fixed)', () => {
  const mean = E.verdict(P, playTags(4, ['claim_give', 'stingy', 'selfspend', 'betrayed', 'plea_not']));
  const kind = E.verdict(P, playTags(4, ['claim_problem', 'gave', 'released', 'apologised', 'vault', 'punctual', 'kept', 'mutual', 'plea_guilty']));
  assert.notEqual(mean.id, kind.id);
  assert.ok(mean.index > kind.index + 20, `${mean.index} vs ${kind.index}`);
});

test('verdict has every required part, and all evidence is quoted from the player’s own answers', () => {
  for (const r of RUNS) {
    const v = E.verdict(P, r), mine = r.answers.map((a) => allQ.find((x) => x.id === a.q).a[a.o][4]);
    for (const k of ['title', 'charge', 'accusation', 'redeeming', 'warning', 'caption', 'caseNo']) assert.ok(v[k], k);
    assert.equal(v.evidence.length, 3);
    v.evidence.forEach((x) => { assert.equal(mine[x.no - 1], x.text); });
    assert.ok(mine.includes(v.contradiction.a) && mine.includes(v.contradiction.b));
    assert.notEqual(v.contradiction.a, v.contradiction.b);
    assert.ok(v.contradiction.line);
    if (v.redeemingProof) assert.ok(mine.includes(v.redeemingProof));
    v.evidence.forEach((x) => assert.ok(x.text !== v.contradiction.a && x.text !== v.contradiction.b, 'no line repeated'));
    assert.ok(v.index >= 4 && v.index <= 99);
  }
});

test('24–32 archetypes; every one is reachable and none dominates (1.5%–7% of random play)', () => {
  assert.ok(P.archetypes.length >= 24 && P.archetypes.length <= 32);
  for (const [id, n] of Object.entries(dist(RUNS))) { const p = n / RUNS.length; assert.ok(p > 0.015 && p < 0.07, `${id} ${p}`); }
});

test('contradictions: at least 80% of runs hit a written one, and every rule is reachable', () => {
  const kinds = RUNS.filter((r) => E.verdict(P, r).contradiction.kind === 'rule').length;
  assert.ok(kinds / RUNS.length > 0.8);
  const seen = new Set(RUNS.flatMap((r) => E.contradictions(P, r).map((c) => c.line)));
  for (let i = 0; i < 6000 && seen.size < P.contradictions.length; i++) E.contradictions(P, play(i + 900000)).forEach((c) => seen.add(c.line));
  const dead = P.contradictions.filter((c) => !seen.has(c[3])).map((c) => c.slice(0, 2).join('×'));
  assert.deepEqual(dead, []);
});

test('live contradiction fires on the answer that completes it, quoting both statements', () => {
  const run = E.createRun(1);
  E.answer(P, run, 'claim', 0); // the generous one
  let q, hit = null;
  while ((q = E.current(P, run)) && !hit) {
    const def = allQ.find((x) => x.id === q.id), o = def.a.findIndex((a) => a[2].includes('stingy'));
    E.answer(P, run, q.id, Math.max(0, o)); hit = E.liveContradiction(P, run, 8);
  }
  assert.match(hit.a, /generous one/);
});

test('stale / duplicate / invalid answers are ignored; undo steps back', () => {
  const run = E.createRun(9);
  assert.ok(E.answer(P, run, 'claim', 1));
  assert.equal(E.answer(P, run, 'claim', 1), false);
  assert.equal(E.answer(P, run, E.current(P, run).id, 99), false);
  assert.equal(run.answers.length, 1);
  E.undo(run); assert.equal(E.current(P, run).id, 'claim');
  assert.equal(E.verdict(P, run), null);
});

test('corrupt saved runs are rejected', () => {
  for (const bad of [null, {}, { v: 1, seed: 1, answers: [] }, { v: 2, seed: 1, answers: [{ q: 'plea', o: 0 }] }, { v: 2, seed: 1, answers: [{ q: 'claim', o: 44 }] }, { v: 2, seed: 1, answers: [null] }]) assert.equal(E.restore(P, bad), null);
});

test('compare link round-trips, carries no answers, and rejects tampering', () => {
  const v = E.verdict(P, RUNS[0]);
  const t = E.encodeRival(v, '  Tolá 😭 <b>  ');
  const r = E.decodeRival(P, t);
  assert.equal(r.name, 'Tolá 😭 b'); assert.equal(r.id, v.id); assert.deepEqual(r.traits, v.traits);
  const payload = Buffer.from(t, 'base64url').toString();
  RUNS[0].answers.forEach((a) => assert.ok(!payload.includes(a.q + '"')));
  for (const bad of ['', 'x', '!!!', 'a'.repeat(500), Buffer.from('[1,"nope",50,[1,2,3,4,5,6,7,8],""]').toString('base64url'), Buffer.from('[1,"ghost",5000,[1,2,3,4,5,6,7,8],""]').toString('base64url'), undefined]) assert.equal(E.decodeRival(P, bad), null);
  const c = E.compare(P, v, r);
  assert.equal(c.winner, 'tie');
});

test('X captions fit: every caption + hashtag + link is within 280 weighted characters', () => {
  assert.equal(E.xLength('ab https://example.com/very/long/path?x=1'), 3 + 23);
  assert.equal(E.xLength('😭'), 2);
  P.archetypes.forEach((a) => { const n = E.xLength(E.captionFor(P, a) + ' https://wahalaverse.vercel.app/audit.html?vs=x'); assert.ok(n <= 280, a.id + ' ' + n); });
});

test('content lint: options are tappable-short, ids unique, copy complete, no clinical language', () => {
  assert.equal(new Set(allQ.map((q) => q.id)).size, allQ.length);
  const all = JSON.stringify(P);
  assert.ok(!/narciss|bipolar|disorder|diagnos|autis|adhd|psycho|therapy session|suicid|depress/i.test(all));
  allQ.forEach((q) => { assert.ok(q.q.length <= 80, q.q); assert.ok(q.a.length >= 4 && q.a.length <= 5);
    q.a.forEach((a) => { assert.equal(a.length, 6, q.id); assert.ok(a[0].length <= 52, a[0]); assert.ok(a[4].length <= 92, a[4]); if (q.id !== 'plea') assert.ok(a[5], q.id); a[2].split(' ').filter(Boolean).forEach((t) => assert.match(t, /^\w+$/)); }); });
  const receipts = allQ.flatMap((q) => q.a.map((a) => a[4])); assert.equal(new Set(receipts).size, receipts.length);
});
