# Campaign automation: design (not built, separate workstream)

Goal: help one person run a real campaign from WahalaVerse's own accounts. AI drafts, a person approves,
Buffer publishes, results come back to one table.

## Flow (n8n)
```
1 IDEAS     daily 08:00 → read verdicts, captions and last results → AI drafts 6 posts → save as "draft"
2 CHECKS    each draft → length, link, banned words, duplicate check → "needs_review" or "rejected"
3 REVIEW    message to the owner (Telegram): Approve / Edit / Reject → "approved"
4 PUBLISH   hourly 09:00–22:00 → take ONE approved post due now → Buffer createPost → "scheduled"
5 RESULTS   daily 23:00 → owner pastes or n8n fetches post metrics → update the table → summary message
```
Workflows 1, 2 and 5 never publish. Only 4 can, and only for rows a person approved.

## Campaign table (Google Sheet or n8n data table)
| Column | Purpose |
|---|---|
| `id`, `created_at` | Record |
| `status` | draft, needs_review, approved, scheduled, posted, rejected |
| `channel` | x, whatsapp_channel, instagram |
| `angle` | verdict, question, contradiction, challenge, behind_the_scenes |
| `text`, `image_url`, `link` | The post |
| `text_hash`, `nearest_match` | Duplicate check |
| `test_id`, `variant` | Creative test |
| `approved_by`, `approved_at` | Proof a person approved it |
| `buffer_post_id`, `posted_at` | Publishing record |
| `views`, `likes`, `reposts`, `replies`, `link_clicks` | Results |

## Duplicate check
Reject a draft if its normalised text matches any earlier post, or if more than 60% of its three-word
sequences appear in one. X prohibits identical or near-identical posts, on one account or across several.

## Creative tests
One change at a time, for example a verdict card against a contradiction card. Same time slot on different
days, at least 3 posts per variant, judged on link clicks and reposts per 1,000 views. With small numbers,
treat the result as a hint.

## Hard rules
- Only accounts WahalaVerse owns, connected through Buffer's official login.
- No fake accounts, bot comments, engagement groups, bought engagement or trend manipulation.
- No automated replies. Since February 2026 X's API limits programmatic replies, and people can tell.
- Never post a player's result without their permission. We do not hold player data anyway.
- Label paid or gifted promotion.
- Keys live in n8n credentials, never in this repo. Buffer's key can post as you, so treat it like a password.
- Kill switch: turning off workflow 4 stops all publishing.

## Analytics
The site has no tracking today, and this design keeps it that way. Buffer and X show views and clicks.
Counting starts and completions inside the game would need a privacy-friendly counter, a privacy page update
and your approval.

## Suggested campaign rhythm
| Date | Posts |
|---|---|
| 27–28 Dec | 2 teasers: the judge, one question with no link |
| 29 Dec | Launch post with card and link, then 2 verdict posts |
| 30 Dec | 3 posts: best contradiction, a challenge, a "which one are you?" |
| 31 Dec | 3 posts: 2027 warnings, last call, thank you |

That fits inside Buffer Free's 10 scheduled posts per channel, if a few slots are refilled.

## Needed from the owner to build it
Buffer account with X connected, an n8n home (cloud or server), a Telegram chat for approvals, an AI key with a
spending limit. For this December it is quicker to schedule the posts by hand in Buffer.

## Sources
- X automation rules: https://help.x.com/en/rules-and-policies/x-automation
- X platform manipulation: https://help.x.com/rules-and-policies/platform-manipulation
- Buffer API: https://developers.buffer.com/index.md
- X composer link: https://docs.x.com/x-for-websites/post-button/guides/web-intent
