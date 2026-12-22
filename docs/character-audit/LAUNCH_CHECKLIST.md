# 2026 Character Audit: launch checklist

Campaign window: 29–31 December 2026. Nothing here is live until the owner approves the merge.

## Done and tested (branch `character-audit-2026`)
- [x] 11 questions per audit: 7 core, 2 follow-ups triggered by earlier answers, 1 wildcard, 1 plea
- [x] 34 questions in the bank, 30 verdicts, 51 written contradictions
- [x] Same answers always give the same verdict; no verdict dominates in 3,000 simulated audits
- [x] Every evidence line is quoted from the player's own answers
- [x] X card (1600×900) and WhatsApp Status card (1080×1920) for the audit and all existing games
- [x] X composer link, phone share menu, save image, copy image, copy caption, challenge link
- [x] Runs under the production security policy with no console errors
- [x] 360 px phone: no sideways scroll, all options visible, touch targets 48 px or taller
- [x] Reduced-motion support, keyboard focus, screen-reader announcements
- [x] Existing games' tests still pass

## Owner: before launch
- [ ] Play it on a real Android phone and a real iPhone. Share one card to X and one to WhatsApp Status.
      (Automated tests cannot prove what those apps do with the image and caption.)
- [ ] Read all questions and verdicts in `audit-pack-2026.js`. Strike anything off-tone.
- [ ] Decide the Vercel plan (see `COSTS.md`): the free plan is for non-commercial use.
- [ ] Confirm info@technoestro.com receives mail. It is the public privacy contact.
- [ ] Review the new privacy wording (sections 4 and 6 of `privacy.html`) and set its effective date
      to the publication date.
- [ ] Approve the merge to `main`. Merging deploys to production.

## Launch day (after approval)
- [ ] Merge, wait for Vercel, open https://wahalaverse.vercel.app/?page=audit in a private window
- [ ] Post the link once from a test account; confirm the picture preview appears
      (`assets/og-audit.jpg` only exists on production after the merge)
- [ ] Complete one audit on mobile data; time it
- [ ] Watch Vercel usage daily during the campaign

## Rollback
Revert the merge commit on `main`, or promote the previous deployment in Vercel. No data to migrate:
the game stores nothing on a server.

## After the campaign
- [ ] Move the home banner down or remove it in January (one block in `app.js`, `aud-promo`)
- [ ] Before accounts go live (Milestone 2): the database only accepts certain activity types.
      Add `character_audit_completed` or those records will block syncing.
