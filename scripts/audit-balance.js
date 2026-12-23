// Balance report for the Character Audit. Plays N random audits and prints how often each
// verdict appears. With --fit it also searches for per-archetype bias values that even
// the distribution out, and writes them to `bias` in audit-pack-2026.js.
//   node scripts/audit-balance.js [--fit]
const E = require('../audit-engine.js'), P = require('../audit-pack-2026.js');
function lcg(s) { return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
function play(seed) { const r = lcg(seed * 7919 + 13), run = E.createRun(Math.floor(r() * 2 ** 32)); let q; while ((q = E.current(P, run))) E.answer(P, run, q.id, Math.floor(r() * q.options.length)); return run; }
function dist(runs) { const c = Object.fromEntries(P.archetypes.map((a) => [a.id, 0])); runs.forEach((r) => c[E.rank(P, r)[0].arch.id]++); return c; }
module.exports = { play, dist, lcg };
if (require.main === module) {
  const runs = Array.from({ length: 4000 }, (_, i) => play(i + 1)), target = runs.length / P.archetypes.length;
  if (process.argv.includes('--fit')) for (let k = 0; k < 60; k++) { const c = dist(runs); P.archetypes.forEach((a) => { P.bias[a.id] = +((P.bias[a.id] || 0) + 0.05 * Math.log((target + 5) / (c[a.id] + 5))).toFixed(3); }); }
  const c = dist(runs);
  console.log(Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => k.padEnd(12) + (100 * n / runs.length).toFixed(1) + '%').join('\n'));
  const idx = runs.map((r) => E.verdict(P, r)); const kinds = idx.filter((v) => v.contradiction.kind === 'rule').length;
  const g = {}; runs.forEach((r) => { const k = E.recommend(P, r).game; g[k] = (g[k] || 0) + 1; }); console.log('recommended next:', Object.entries(g).map(([k, n]) => k + ' ' + (100 * n / runs.length).toFixed(1) + '%').join(', '));
  const s = idx.map((v) => v.index).sort((a, b) => a - b);
  console.log('written contradictions:', (100 * kinds / runs.length).toFixed(1) + '%', '| index p5/p50/p95:', s[200], s[2000], s[3800]);
  if (process.argv.includes('--fit')) { // write the fitted values back into the pack
    const fs = require('fs'), f = require.resolve('../audit-pack-2026.js'), src = fs.readFileSync(f, 'utf8');
    fs.writeFileSync(f, src.replace(/bias: \{[^}]*\}/, 'bias: { ' + Object.entries(P.bias).map(([k, v]) => k + ': ' + v).join(', ') + ' }'));
    console.log('bias written to audit-pack-2026.js');
  }
}
