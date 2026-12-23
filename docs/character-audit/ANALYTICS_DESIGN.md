# Anonymous event design (OFF)

Nothing is collected today. `audit-events.js` has `ENABLED = false`, no address to send to and no sending
code. It only checks that an event matches a closed list. Tests prove a full play-through sends nothing.

## The five events

| Event | Counted when | Extra field | What it cannot tell us |
|---|---|---|---|
| `audit_started` | "Enter the court" is tapped | none | Who, or whether it is a repeat |
| `audit_completed` | The 12th answer is given | none | The verdict or score |
| `result_shared` | The share menu finishes, or save, copy or post is tapped | `via`: menu, save, copy, x, whatsapp | Whether it was really posted |
| `witness_invite_clicked` | "Summon my friends" is tapped | none | Whether the link was sent |
| `another_game_opened` | "Play this next" is tapped | `game`: survive2, sim, atl, create, create-custom, other | The answer that caused the suggestion |

Never sent: nickname, answers, verdict, score, traits, faith choice, case number, invite link, page address,
device ID, or a time more exact than the day. An event with any other name, field or value is refused whole.

## Questions this answers

- Finish rate = completed ÷ started
- Share rate = shared ÷ completed
- Invite rate = invites ÷ completed
- Conversion = another game opened ÷ completed

These are rates of taps, not people. Someone who plays twice counts twice.

## Proposed collection, if approved

1. One small function on our own domain (`/api/e`), so the security policy does not change.
2. It checks the same closed list again, then adds 1 to a counter: `date + event + field`. No row per visit.
3. It does not read or store IP address, browser details or cookies. **The host still sees them** in its own
   short-lived access logs, as it does for every page. The privacy page must say so.
4. No identifier in the browser, and no linking of one event to another.
5. Keep daily totals for 90 days, then keep monthly totals only.
6. Anyone can add fake counts. A rate limit reduces this; treat the numbers as approximate.

## Consent

- Off until the player chooses. One line on the result screen, after the verdict: "Help us count? We record
  taps, never answers or names." with equal **Yes** and **No** buttons.
- "No" and no reply mean nothing is sent. Browser signals (Global Privacy Control, Do Not Track) count as "No".
- Because consent comes at the end, starts before a "Yes" are not counted. Finish rate would then cover
  returning players only. Asking at the start gives better numbers but adds a step before the game. **Owner to choose.**

## Before switching on

- [ ] Owner approves collection, the consent wording and where it is asked
- [ ] Privacy page updated: what, why, how long, how to say no (review against the Nigeria Data Protection Act)
- [ ] Storage chosen and its cost approved
- [ ] Sender written, tested to send only the closed list, and tested to send nothing after "No"

## Invite links

The first live version puts the invite after `?vs=`, so a friend's browser sends the nickname and scores to
the host. This branch puts it after `#`, which browsers do not send. Old links still open, but opening one
still sends its `?vs=` part once.
