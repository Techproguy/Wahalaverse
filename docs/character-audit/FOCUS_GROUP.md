# Focus group kit: 2026 Character Audit

**Who:** 12–20 adults (18+). Aim for 16, in four sessions of four. Mix ages 18–24, 25–34 and 35+, genders,
cities, and people who have never seen WahalaVerse. At least a third should use a budget Android phone.
Avoid close friends and staff: they will be kind to you.

**Time:** 50 minutes a session. **People needed:** one to talk, one to write.

> **This repository is public.** Never put names, notes, recordings or results in it. Keep notes in a private
> folder, use P1–P16 instead of names, and delete them 30 days after the last session.

## Set up

- Use this branch, not the live site. The Vercel preview needs a team login, so sign in on the test phones
  and hand them over. Do not remove the protection.
- Backup: run `npm run serve` and open `http://<laptop-address>:8080/?page=audit` on the same Wi‑Fi.
  The phone share menu and Copy image do not work this way, so do not use it for Test 4.
- `?page=audit&case=12` gives everybody the same question route until their answers change the follow-ups.
- Before each person, open a private window. Afterwards, close it.

## Read this aloud (consent)

"Thank you for coming. You will play a comedy game about your year and tell us what you think. It is a joke,
not a psychological test. We are testing the game, not you.

Your answers stay on the phone. Nobody will ask what you chose. You can skip a question, say anything you like
about it, or stop at any time without giving a reason. There is one optional question about faith; it is
switched off, and you do not need to tell us whether you turn it on. We write down opinions with a number, not
your name. We are not recording. Are you 18 or older, and are you happy to continue?"

Each person must say yes to both. If you want audio, photos or screen recording, ask for that separately in
writing; a "no" must not exclude them. If somebody becomes upset, stop, and do not ask why.

## Running order

| Minutes | What |
|---|---|
| 0–5 | Welcome and consent |
| 5–17 | Everybody plays alone, in silence. Facilitator watches (Tests 1, 4 and 5 begin here) |
| 17–24 | Test 3, alone, on paper |
| 24–32 | Test 1 discussion |
| 32–40 | Test 2 |
| 40–47 | Tests 4 and 5 discussion |
| 47–50 | "What is the one thing you would change?" |

Do not explain the game, help, or laugh first. Do not mention sharing or other games before minute 40.

## Test 1: question mix

**Question:** do the themes feel like a real year, with nothing dull or hurtful?
**Do:** half the group plays `case=12`, half plays `case=31`. Write down any question where someone pauses,
laughs, frowns or says something.
**Ask:** Which question do you still remember? Which would you remove? Did any feel too personal? What
happened to you in 2026 that the court never asked about? Did it feel long?
**Record:** remembered, removed, uncomfortable, finished (yes/no), time taken.
**Pass:** 14 of 16 finish; at least 4 themes are remembered without help; no question is called hurtful by 2 people.
**If not:** cut or rewrite that question. One person hurt is enough to discuss it.

## Test 2: narrator tone

**Question:** is the judge funny, or just rude?
**Do:** read the three versions aloud, in a different order each session. Do not say which is ours.

*Player said they were generous, then went to the toilet when the bill came.*

- **A (current):** "Generosity does not hide in a toilet."
- **B (softer):** "The court understands. The bill was large, and your heart was small that day."
- **C (harsher):** "You are not generous. You are a professional bill dodger, and everybody at that table knows."

*Player said they ended a relationship quietly because they needed to.*

- **A (current):** "No joke here. The court stands with you."
- **B:** "Quiet exit. Even the neighbours did not hear."
- **C:** "So you ran."

**Ask:** Which one would you send to a friend? Which would annoy you if it were about you? Where did the judge
go too far, or not far enough? Did it sound Nigerian, or like somebody copying?
**Record:** favourite, "too far", exact words people repeat.
**Pass:** A is favourite for 9 of 16, and no more than 2 call A too harsh.
**If not:** B wins: soften the live interruptions first. C wins: do not go harsher on relationships, money or faith.

## Test 3: verdict relevance

**Question:** does the verdict feel earned by *their* answers?
**Do:** alone, each person opens the full case file and scores 1–5: "This verdict fits what I answered",
"The evidence is really what I chose", "The contradiction is fair", "It made me laugh". Then show them another
player's verdict from `SAMPLE_VERDICTS.md` and ask which one fits them better.
**Ask:** Which line felt like it knew you? Which felt random? Was anything in it untrue? Did "How the court
counted" make sense?
**Pass:** average 4 or more for fit and evidence; 12 of 16 choose their own verdict; nobody finds evidence they
did not choose (that is a bug: write down the case number).

## Test 4: share visibility and appeal

**Question:** do people see the invitation and want to use it?
**Do:** at the verdict, say nothing for 30 seconds. Record what they touch first, and whether they scroll.
Later ask them to "show this to somebody" and time it. Nobody must post publicly; sending to themselves is fine.
**Ask:** What can you do on this screen? (Do not point.) What do you think "Summon my friends" does? What would
stop you posting this? Card or link: which would you send, and where? What does the link tell your friend?
**Record:** noticed without help, first tap, seconds to send, worked in X and WhatsApp (yes/no, phone model).
**Pass:** 13 of 16 notice it without help; 8 of 16 say they would share and can name who with; everybody who
tries can send within 30 seconds; nobody believes they must share to see their result.

## Test 5: moving to other games

**Question:** does the suggestion lead people into WahalaVerse?
**Do:** after sharing, say "carry on if you like" and wait two minutes.
**Ask:** Why did it suggest that game? Does the reason make sense? Would you have pressed it at home? What did
you expect from the appeal, and did it give you that? Did anything feel like a trick?
**Record:** opened the suggested game, opened another, did the appeal, stopped.
**Pass:** 6 of 16 open another game without being asked; 12 of 16 can explain the reason; nobody feels tricked.

## Score sheet (one row per person, kept privately)

`P no · age band · phone · case link · finished · minutes · remembered Qs · remove Qs · tone A/B/C · too far? ·
fit 1–5 · evidence 1–5 · contradiction 1–5 · laugh 1–5 · own verdict picked? · saw invite? · first tap ·
seconds to send · would share with · next game opened? · appeal? · felt tricked? · one change`

## Reading the results

Sixteen people show problems and patterns. They do not prove percentages, so do not publish "81% loved it".
Fix in this order: anything hurtful, anything broken, anything not noticed, then jokes that did not land.
The numbers above are our own targets, set before testing. Do not lower them afterwards to pass.
