// Writes docs/character-audit/SAMPLE_VERDICTS.md: complete verdicts for six believable players,
// produced by the real engine. Each player is a list of preferred answer tags.
//   node scripts/audit-samples.js
const E = require('../audit-engine.js'), P = require('../audit-pack-2026.js'), fs = require('fs'), path = require('path');
const all = Object.fromEntries([...P.questions, ...P.followups, ...P.wildcards, P.plea].map((q) => [q.id, q]));
const PEOPLE = [
  ['Tola, 24. Says they were generous. Was not.', 'claim_give stingy vanished noshow selfspend neverwrong noshame plea_not w_money'],
  ['Emeka, 31. Kind, late, tired.', 'claim_loyal gave lent liedway defended healed released apologised plea_guilty'],
  ['Zainab, 27. In love with somebody who replies “k”.', 'claim_disc paragraph subtweet situationship aww broke folded mummy plea_mum'],
  ['Chidi, 35. “I don’t do wahala.”', 'claim_peace beef onlinefight wrongstrong petty hotmic plea_but'],
  ['Amaka, 29. Knows everybody’s business.', 'claim_loyal gossip wrongchat leaked screenshot gister twoface plea_not'],
  ['Kunle, 40. Behaved. Annoyingly.', 'claim_problem gave humble punctual peaceful good apologised vault careful kept mutual honest plea_guilty'],
];
let md = '# Sample verdicts\n\nInvented players, real engine output (`node scripts/audit-samples.js`). Each player is shown on the route,\nout of 60, where their character comes through most; an ordinary run can be a looser fit. Every evidence line below is one of the answers listed.\n';
const hits = (tags, seed) => { const want = tags.split(' '), run = E.createRun(seed); let q, n = 0; while ((q = E.current(P, run))) { const o = all[q.id].a.findIndex((a) => a[2].split(' ').some((t) => want.includes(t))); if (o >= 0) n++; E.answer(P, run, q.id, Math.max(0, o)); } return n; };
for (const [who, tags] of PEOPLE) {
  // Of 60 question routes, use the one that gives this person the most to say.
  let seed = 1; for (let s = 2; s <= 60; s++) if (hits(tags, s) > hits(tags, seed)) seed = s;
  const want = tags.split(' '), run = E.createRun(seed); let q; const log = [];
  while ((q = E.current(P, run))) { const o = Math.max(0, all[q.id].a.findIndex((a) => a[2].split(' ').some((t) => want.includes(t)))); log.push(`${q.number}. ${q.q} **${q.options[o]}**`); E.answer(P, run, q.id, o); }
  const v = E.verdict(P, run), n = E.recommend(P, run);
  md += `\n## ${v.title}\n\n_${who}_\n\n**Charge:** ${v.charge}. **Wahala index:** ${v.index}/100\n\n${v.accusation}\n\n**Evidence**\n${v.evidence.map((x) => `- Q${x.no}: ${x.text}`).join('\n')}\n${v.remarks.length ? `\n**The court also noticed:** ${v.remarks.join(' ')}\n` : ''}\n**Contradiction**\n- First: ${v.contradiction.a}\n- Then: ${v.contradiction.b}\n- The court: ${v.contradiction.line}\n\n**In your defence:** ${v.redeeming}${v.redeemingProof ? ` On record: ${v.redeemingProof}` : ''}\n\n**2027 warning:** ${v.warning}\n\n**Invitation shown:** ${E.summonsFor(P, run).join(' ')}\n\n**Suggested next game:** ${n.name}, because of Q${n.no}: ${n.because}\n\n<details><summary>All 12 answers</summary>\n\n${log.join('\n')}\n\n</details>\n`;
}
fs.writeFileSync(path.join(__dirname, '../docs/character-audit/SAMPLE_VERDICTS.md'), md);
