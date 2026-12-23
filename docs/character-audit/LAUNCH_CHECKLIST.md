# 2026 Character Audit: launch checklist

**Version 2** was approved for merge by the owner on 24 December 2026 (PR #16), so it can be tested on the
live site. Phone tests and the focus group are still to do. Campaign target: 29–31 December 2026.

## Built and tested on this branch
- [x] 50 questions in 10 themes, plus follow-ups; 12 shown each time (4 common, 6 themed, 2 follow-ups)
- [x] Average score differs by under 4 points whichever random question a player gets
- [x] 30 verdicts, each with extra remarks that appear only when earned by an answer
- [x] Verdict, invitation and both share buttons fit one 360×640 screen, for all 30 verdicts
- [x] Full case file, next game and appeal open without sharing
- [x] Every existing game, all five Assume Their Life roles and all three Survive scenarios can be suggested
- [x] Faith question off by default, never scored or shown in the result
- [x] No data sent during a full play-through; events designed but switched off
- [x] Invite details no longer reach the host; old links still open

## 24–27 December: decide and test
- [ ] Owner plays it on a real Android phone and a real iPhone, and shares to X and WhatsApp
- [ ] Owner reads `SAMPLE_VERDICTS.md` and the questions in `audit-pack-2026.js`; strikes anything off-tone
- [ ] Run the focus group (`FOCUS_GROUP.md`), 12–20 consenting adults
- [ ] Fix what it finds: hurtful, broken, unnoticed, then unfunny
- [ ] Decide whether the event counts are worth switching on this year. Recommendation: no, launch without them

## 28 December: go or no-go
Go only if all are true:
- [ ] Nobody found evidence they did not choose, and no question is still called hurtful
- [ ] 13 of 16 noticed the invitation without help
- [ ] Sharing worked on at least one real Android phone and one iPhone
- [ ] CI passes on the final commit
- [x] Privacy page effective date set to the publication date
- [ ] info@technoestro.com receives mail
- [ ] Vercel plan decided (`COSTS.md`): the free plan is for non-commercial use
- [x] Owner approves the merge in writing

If any fail, keep version 1 live. It works, and a late swap is riskier than an older game.

## Launch
- [ ] Merge, wait for Vercel, complete one audit in a private window on mobile data
- [ ] Open an old `?vs=` invite and a new `#vs=` invite
- [ ] Post once from a genuine account and check the picture preview
- [ ] Watch Vercel usage daily until 2 January

**Effect on current players:** a file saved in version 1 cannot be reopened, because the questions changed.
The player sees "The court has new questions" and starts again. Merging before the main push limits this.

## Rollback
Revert the merge commit on `main`, or promote the previous deployment in Vercel. No server data is involved.
Invites made in version 2 would still open the game after a rollback, but without the friend comparison.

## January
- [ ] Remove or move the home banner (`aud-promo` in `app.js`)
- [ ] Before accounts go live: add `character_audit_completed` to the database's allowed activity types
