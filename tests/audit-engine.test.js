// Character Audit — engine + content-pack guarantees (deterministic; no DOM).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('../audit-engine.js');
const P = require('../audit-pack-2026.js');
const { play, dist } = require('../scripts/audit-balance.js');

const RUNS = Array.from({ length: 3000 }, (_, i) => play(i + 50000));
const allQ = [...P.core.flatMap((s) => s.variants), ...P.followups, ...P.wildcards, P.plea];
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

test('every audit is exactly 11 questions (brief: 10–12), no repeats, 3 adaptive, plea last', () => {
  for (const r of RUNS) {
    assert.equal(r.answers.length, 11);
    const ids = r.answers.map((a) => a.q);
    assert.equal(new Set(ids).size, 11);
    assert.equal(ids[0], 'claim'); assert.equal(ids[10], 'plea');
    assert.equal(ids.filter((i) => /^(fu|x)_/.test(i)).length, 3);
  }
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
    for (const k of ['title', 'charge', 'accusation', 'redeeming', 'warning', 'caption', 'aggravating', 'caseNo']) assert.ok(v[k], k);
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
  for (const bad of [null, {}, { v: 2, answers: [] }, { v: 1, seed: 1, answers: [{ q: 'plea', o: 0 }] }, { v: 1, seed: 1, answers: [{ q: 'claim', o: 44 }] }, { v: 1, seed: 1, answers: [null] }]) assert.equal(E.restore(P, bad), null);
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
  assert.equal(c.winner, 'tie'); assert.equal(c.likeness, 99);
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
    q.a.forEach((a) => { assert.equal(a.length, 6, q.id); assert.ok(a[0].length <= 52, a[0]); assert.ok(a[4].length <= 92, a[4]); if (q.id !== 'plea') assert.ok(a[5], q.id); }); });
  const receipts = allQ.flatMap((q) => q.a.map((a) => a[4])); assert.equal(new Set(receipts).size, receipts.length);
});
