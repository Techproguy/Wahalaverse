/* WahalaVerse — 2026 Character Audit CONTENT PACK (question bank, archetypes, contradictions).
   Pure data + copy; all logic is in audit-engine.js. Playful entertainment, not a
   psychological test. Exposes window.WAHALA_AUDIT_2026 / module.exports.

   Trait codes:  G generosity · D drama · M money recklessness · F broken promises
                 L love foolishness · Y loyalty · A avoidance/ghosting · E ego (low self-awareness)

   Option tuple: [text, weights, tags, face, receipt, quip]
     receipt = the evidence line quoted in the verdict (second person, past tense)
     quip    = what the auditor says straight after the answer */
(function (root, factory) {
  'use strict';
  const pack = factory();
  if (typeof module === 'object' && module.exports) module.exports = pack;
  else root.WAHALA_AUDIT_2026 = pack;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const traits = {
    G: { label: 'Generosity', good: true },
    D: { label: 'Drama' },
    M: { label: 'Money recklessness' },
    F: { label: 'Broken promises' },
    L: { label: 'Love foolishness' },
    Y: { label: 'Loyalty', good: true },
    A: { label: 'Ghosting' },
    E: { label: 'Ego' },
  };

  // --- THEMES: label = the exhibit tag on the question; prop = the drawing beside it. ---
  const themes = {
    claim: { label: 'Opening statement', prop: 'mic' }, plea: { label: 'Final plea', prop: 'gavel' },
    internet: { label: 'Internet behaviour', prop: 'phone' }, embarrass: { label: 'Public embarrassment', prop: 'banana' },
    love: { label: 'Love and breakups', prop: 'heart' }, give: { label: 'Generosity', prop: 'pot' },
    conflict: { label: 'Conflict and peace', prop: 'horn' }, promise: { label: 'Promises', prop: 'clock' },
    money: { label: 'Money', prop: 'cash' }, loyal: { label: 'Loyalty', prop: 'zip' }, night: { label: 'After midnight', prop: 'moon' },
    win: { label: 'In your favour', prop: 'cup' }, faith: { label: 'Private, not scored', prop: 'sun' },
    cross: { label: 'Cross-examination', prop: 'lamp' },
  };

  // --- THE ROUTE: 12 steps, the same shape for everybody.
  //   ask: a common anchor question (everyone gets it) · from: one random question from these
  //   themes · follow: an adaptive follow-up. `faith: true` marks the step the optional faith
  //   question replaces when the player has switched it on.
  const plan = [
    { ask: 'claim' }, { from: 'give' }, { ask: 'onmyway' }, { follow: true },
    { from: 'internet' }, { ask: 'wrong' }, { from: 'love' }, { from: 'embarrass' },
    { from: 'money loyal conflict promise night', faith: true }, { follow: true },
    { from: 'win' }, { ask: 'plea' },
  ];

  // --- QUESTION BANK ----------------------------------------------------------------
  const questions = [
    { id: 'claim', theme: 'claim', q: 'Before we open your file: who were you in 2026?', a: [
      ['The generous one. I gave and gave.', 'G1 E1', 'claim_give', 'sus', 'You told this court: “I was the generous one.”', 'Noted. We will be checking.'],
      ['The peaceful one. I don’t do wahala.', 'D-1 E1', 'claim_peace', 'side', 'You told this court: “I don’t do wahala.”', 'Interesting. Your file is very thick for a peaceful person.'],
      ['The disciplined one. Money, sleep, gym.', 'M-1 E1', 'claim_disc', 'sus', 'You told this court: “I was the disciplined one.”', 'Which gym? Give us the address.'],
      ['The loyal one. My people know me.', 'Y1 E1', 'claim_loyal', 'side', 'You told this court: “I was the loyal one.”', 'We have invited your people. They are outside.'],
      ['Honestly? I was the problem.', 'E-2', 'claim_problem', 'shock', 'You told this court: “I was the problem.”', 'Wait. You people normally deny it first.'],
    ] },
    { id: 'salary', theme: 'money', q: 'Money entered your account. How long did it stay?', a: [
      ['Under 72 hours. It was a spiritual attack.', 'M3', 'broke', 'cry', 'Your money lasted under 72 hours. You blamed the spirit realm.', 'The attacker’s name was “POS withdrawal”.'],
      ['Two weeks. I was managing.', 'M1', 'managing', 'side', 'Your money lasted two weeks, and you called that “managing”.', 'Managing who? The money left you.'],
      ['It stayed. I have a budget.', 'M-2 E1', 'budget', 'sus', 'You claimed to own a budget.', 'A budget. In this economy. Continue.'],
      ['I stopped checking. Peace of mind.', 'M2 A2', 'nocheck', 'dead', 'You stopped checking your balance so it could not hurt you.', 'The balance has been asking after you.'],
    ] },
    { id: 'purchase', theme: 'money', q: 'What was your most irresponsible purchase of 2026?', a: [
      ['Aso-ebi for someone I barely know.', 'M2 G1', 'splurge', 'money', 'You bought aso-ebi for a couple you could not identify in daylight.', 'What is the groom’s surname? Take your time.'],
      ['A gadget. My old one was fine.', 'M3', 'splurge', 'money', 'You replaced a gadget that was working perfectly.', 'The old one is in the drawer, crying.'],
      ['Food delivery. Again and again.', 'M2 A1', 'splurge', 'laugh', 'You paid delivery fees for rice you could have cooked.', 'The rider knows your birthday.'],
      ['None. I am still wearing 2019.', 'M-2 G-1', 'budget', 'side', 'You are still wearing clothes from 2019 and calling it discipline.', 'That shirt has seen three governments.'],
    ] },
    { id: 'loan', theme: 'give', q: 'A friend asked to borrow ₦20k. What happened?', a: [
      ['I sent it. Money and friend both vanished.', 'G3 M1', 'gave lent', 'cry', 'You lent ₦20k and lost both the money and the friend.', 'A two-for-one deal. Sorry for your loss.'],
      ['Said “things are tight” while eating shawarma.', 'G-3 E1', 'stingy lied', 'shock', 'You said “things are tight” with shawarma in your hand.', 'Double sausage, by the way. We checked.'],
      ['Left it on read. It is still there.', 'G-2 A3', 'stingy ghosted', 'ghost', 'You left a friend’s loan request on read. It is still there.', 'They can see the blue ticks, you know.'],
      ['Sent ₦5k. Then told people about it.', 'G1 E3', 'gave announced', 'side', 'You gave ₦5k and issued a press release.', 'Will there be a documentary?'],
    ] },
    { id: 'meat', theme: 'give', q: 'One piece of meat left in the pot. Someone hasn’t eaten. And then?', a: [
      ['I ate it, then joined the search party.', 'G-3 D1 E1', 'stingy lied', 'shock', 'You ate the last meat, then helped them look for it.', 'You even checked under the pot. Wicked.'],
      ['I left it. I deserve an award.', 'G2 E1', 'gave announced', 'side', 'You left the last meat for someone and have mentioned it ever since.', 'The award has been sent to your village.'],
      ['I shared it. The bigger half was mine.', 'G1', 'half', 'smirk', 'You shared the last meat into two unequal halves.', '“Bigger half.” Mathematics is weeping.'],
      ['I ate it and confessed with my chest.', 'G-2 E-1', 'stingy honest', 'laugh', 'You ate the last meat and confessed with no remorse.', 'Honest thief. Rare species.'],
    ] },
    { id: 'lovelife', theme: 'love', q: 'Your love life in 2026 was mostly…', a: [
      ['A situationship. No name, plenty tears.', 'L3', 'situationship', 'cry', 'You spent 2026 in a relationship that had no name.', 'Even NEPA gives notice. This one gave vibes.'],
      ['My ex. Again. Please don’t ask.', 'L3 F1', 'ex', 'shock', 'You went back to your ex. Again.', 'We are asking.'],
      ['Stable. Somebody is enduring me.', 'L-1 Y2', 'taken', 'love', 'Someone endured you for the whole of 2026.', 'We have asked them to blink twice.'],
      ['I was the red flag.', 'A2 D1 E-1', 'redflag honest', 'smirk', 'You confessed to being the red flag.', 'At least it was in your size.'],
      ['Nobody. By choice. Mostly.', 'L-1 A1 E1', 'single', 'side', 'You were single “by choice”. The choice was not only yours.', 'The word “mostly” is doing heavy lifting.'],
    ] },
    { id: 'kreply', theme: 'love', q: 'They replied “k” to your long message. Your move?', a: [
      ['Another paragraph. With headings.', 'L3', 'paragraph', 'cry', 'You answered “k” with another full paragraph.', 'Was there a conclusion and references?'],
      ['I posted a status they would understand.', 'D3 L1', 'subtweet', 'rage', 'You answered “k” with a WhatsApp status aimed at one person.', '214 people viewed it. Not them.'],
      ['I vanished for three weeks.', 'A3', 'ghosted', 'ghost', 'You answered “k” by vanishing for three weeks.', 'Did you win? How do you know?'],
      ['I am the one who sends “k”.', 'A1 E2', 'redflag', 'smirk', 'You are the person who replies “k”.', 'So it was YOU.'],
    ] },
    { id: 'wrong', theme: 'conflict', q: 'Mid-argument, you realise you are wrong. What now?', a: [
      ['I got louder. Volume is evidence.', 'D3 E2', 'wrongstrong', 'rage', 'You knew you were wrong and increased the volume.', 'The neighbours agreed with you out of fear.'],
      ['“It’s not even about that.”', 'D2 E3', 'wrongstrong', 'side', 'You were wrong, so you said “it’s not even about that”.', 'It was about that.'],
      ['I apologised on the spot.', 'D-2 E-3', 'apologised', 'love', 'You apologised in the middle of an argument.', 'On the spot?! Who raised you? Thank them.'],
      ['I went quiet and left.', 'A3', 'ghosted', 'ghost', 'You were losing an argument, so you left the building.', 'Technically undefeated.'],
    ] },
    { id: 'notalking', theme: 'conflict', q: 'How many people are you not talking to right now?', a: [
      ['None. My heart is clean.', 'D-2 E1', 'peaceful', 'sus', 'You claimed to have zero enemies in 2026.', 'Zero? We have a list here. It has pages.'],
      ['One or two. They know what they did.', 'D2', 'beef', 'side', 'You are not talking to people and have not told them why.', 'They do not know what they did.'],
      ['I lost count. I need a spreadsheet.', 'D3', 'beef', 'laugh', 'You have more enemies than you can count without software.', 'We can recommend a template.'],
      ['I’m fine with everybody. It’s them.', 'D2 E2', 'beef', 'smirk', 'Several people are not talking to you. You think it’s “them”.', 'All of them? At once? Coincidence.'],
    ] },
    { id: 'onmyway', theme: 'promise', q: '“I’m on my way.” Where were you really?', a: [
      ['In bed. Phone on my chest.', 'F3', 'liedway', 'laugh', 'You said “I’m on my way” from your bed.', 'On your way to what? REM sleep?'],
      ['Bathroom. Water had touched my body.', 'F2', 'liedway', 'smirk', 'You said “I’m on my way” from the bathroom.', 'Spiritually, you had left.'],
      ['Actually on my way. I’m always early.', 'F-3 Y1', 'punctual', 'shock', 'You arrived early to things in Nigeria.', 'Early? Here? Who did you find there?'],
      ['I never came. I never explained.', 'F3 A2', 'noshow ghosted', 'ghost', 'You said you were coming. Nobody has seen you since.', 'They kept rice for you. Rice.'],
    ] },
    { id: 'resolutions', theme: 'promise', q: 'What happened to your January resolutions?', a: [
      ['They died before the 14th.', 'F2', 'flopped', 'dead', 'Your January resolutions did not live to see the 14th.', 'No burial. No condolence visit.'],
      ['I did most of them. I have proof.', 'F-3 E1', 'kept', 'shock', 'You kept your resolutions and made sure people knew.', 'Proof? We did not even ask for proof.'],
      ['I’m starting on Monday.', 'F3', 'monday flopped', 'side', 'You have been “starting on Monday” since February.', 'Which Monday? There were 52.'],
      ['I made none. I don’t lie to myself.', 'E-2', 'honest', 'smirk', 'You made no resolutions, to avoid disappointing yourself.', 'You cannot fail an exam you did not write.'],
    ] },
    { id: 'dragged', theme: 'loyal', q: 'People were dragging your close friend. You were there. You…', a: [
      ['Defended them like a SAN.', 'Y3 D1', 'defended', 'love', 'You defended an absent friend like a Senior Advocate.', 'Did you send them an invoice?'],
      ['Stayed quiet and collected the full gist.', 'Y-1 A1', 'gossip', 'side', 'You sat quietly while your friend was dragged, taking notes.', 'You were there as a journalist.'],
      ['Added my own complaint. Safe space.', 'Y-3 D1', 'betrayed', 'shock', 'Your friend was being dragged and you brought extra material.', 'With slides?!'],
      ['Defended them. Then agreed in private.', 'Y-1 E2', 'twoface', 'sus', 'You defended your friend in public and convicted them in private.', 'Two faces. One data plan.'],
    ] },
    { id: 'secret', theme: 'loyal', q: 'A friend told you a secret. How many people know it now?', a: [
      ['Zero. It dies with me.', 'Y3', 'vault', 'love', 'You kept a secret for a whole year.', 'We offered you suya and you still said nothing.'],
      ['One. I told them not to tell anybody.', 'Y-2', 'leaked', 'smirk', 'You shared a secret with one person, who “won’t tell anybody”.', 'That is what your friend said about you.'],
      ['The group chat. It was relevant.', 'Y-3 D2', 'leaked', 'laugh', 'You took a friend’s secret to the group chat because it was “relevant”.', 'Pinned message and everything.'],
      ['I forgot it. I wasn’t listening.', 'A1 E1', 'notlistening', 'dead', 'You kept a secret by not listening to it.', 'Best security system we have seen.'],
    ] },

    // Generosity
    { id: 'g_bill', theme: 'give', q: 'The bill landed on the table. What did your hand do?', a: [
      ['It paid for everybody. My hand is mad.', 'G3 M2', 'gave', 'cry', 'You paid for the whole table, against the advice of your account.', 'They said “God bless you” and ordered dessert.'],
      ['It went to the toilet. With the rest of me.', 'G-3 A2', 'stingy vanished', 'ghost', 'You went to the toilet when the bill arrived.', 'You washed your hands for eleven minutes.'],
      ['It calculated my share. To the last naira.', 'G-1 M-2 D1', 'budget invoice', 'side', 'You calculated your share of the bill to the last naira.', '“I did not eat the coleslaw.” Noted.'],
      ['It typed “I’ll send my part.” It didn’t.', 'F3 G-1', 'owes', 'smirk', 'You said “I’ll send my part” and did not send your part.', 'The account number is still there. Waiting.'],
    ] },

    // Social trends and internet behaviour
    { id: 'i_trend', theme: 'internet', q: 'Which trend did you join and regret by evening?', a: [
      ['A dance challenge. My knee is still in it.', 'D1 E1', 'trend', 'laugh', 'You joined a dance challenge, and your knee has not recovered.', 'The beat dropped. So did you.'],
      ['A hot take on something I never watched.', 'D2 E2', 'hottake', 'rage', 'You gave a hot take on something you had never watched.', 'You were very passionate about that trailer.'],
      ['I let AI write my apology.', 'F2 Y-1 A1', 'robotsorry', 'shock', 'You let AI write your apology.', 'It was very sincere. It began with “Certainly!”'],
      ['None. I watched and judged quietly.', 'E1 D-1 A1', 'judge lurker', 'side', 'You joined no trends. You watched other people and judged.', 'A jury of one. Nobody appointed you.'],
    ] },
    { id: 'i_typing', theme: 'internet', q: 'You typed a long, hot reply online. Then what?', a: [
      ['Posted it. Spelling mistakes and all.', 'D3 E1', 'onlinefight', 'rage', 'You posted a long, angry reply, spelling mistakes and all.', 'You wrote “defiantly”. Twice.'],
      ['Deleted it. Went to drink water.', 'D-2 E-1', 'peaceful good', 'love', 'You typed a hot reply, deleted it and drank water.', 'Water! The jury is standing up.'],
      ['Sent the screenshot to my friends instead.', 'Y-1 D1', 'gossip', 'smirk', 'You stayed quiet online and sent your friends the screenshot.', 'So the case was moved to a private court.'],
      ['Posted it from my other account.', 'D2 A1 Y-1 E1', 'burner', 'ghost', 'You posted the hot reply from your other account.', 'Your other account has your exact grammar.'],
    ] },
    { id: 'i_status', theme: 'internet', q: 'Who were you really posting for in 2026?', a: [
      ['One person. They did not view it.', 'L3 D1', 'subtweet', 'cry', 'You posted for one person, and that person did not view it.', '213 views. The wrong 213.'],
      ['My enemies. I looked very happy.', 'D2 E2', 'beef', 'money', 'You posted your happiness specifically for your enemies.', 'They zoomed in. They saw the generator.'],
      ['My customers. Please patronise me.', 'M-1 G1 Y1', 'hustle', 'money', 'You turned your status into a shop.', 'Is delivery free? The judge is asking privately.'],
      ['Nobody. I only watch.', 'A3', 'lurker', 'ghost', 'You posted for nobody and watched everybody.', 'First viewer. Every time. We noticed.'],
    ] },
    { id: 'i_phone', theme: 'internet', q: 'We are opening your phone in court. What are you deleting first?', a: [
      ['Screenshots of other people’s chats.', 'D2 Y-2', 'gossip screenshot', 'shock', 'You own screenshots of other people’s chats, and you wanted them gone.', 'You put them in folders. By family.'],
      ['My search history. I was only curious.', 'A1 E-1', 'searches', 'sus', 'You tried to delete your search history before the court saw it.', '“Can a goat be jealous of me?” Explain.'],
      ['My notes app. The speeches live there.', 'L2 D1', 'drafts', 'cry', 'Your notes app is where your unsent speeches live.', 'Speech 14 is moving. Send speech 14.'],
      ['Nothing. Open it.', 'E2 D-1 Y1', 'openphone', 'sus', 'You handed your phone to this court with full confidence.', 'Your hand is shaking, but continue.'],
    ] },

    { id: 'x_group', theme: 'internet', q: 'What is your real job in the group chat?', a: [
      ['I read everything. I say nothing.', 'A3', 'lurker', 'ghost', 'You read every group message and contribute nothing.', 'You are CCTV.'],
      ['I start the fire, then mute the chat.', 'D3 A1', 'firestarter', 'laugh', 'You start fires in the group chat, then mute it.', 'They are still burning, by the way.'],
      ['Treasurer. Nobody has paid.', 'Y2 G1 M-1', 'treasurer', 'cry', 'You are the group treasurer, and nobody has paid.', 'Send the account number again. In capitals.'],
      ['I plan the outing, then cancel.', 'F3', 'flopped', 'side', 'You planned the outing and were the first to cancel it.', 'People had already ironed.'],
    ] },

    // Embarrassing moments
    { id: 'e_night', theme: 'embarrass', q: 'Which embarrassment still attacks you at night?', a: [
      ['I waved back. It was not for me.', 'E-1 L1', 'cringe', 'cry', 'You waved back at somebody who was not waving at you.', 'Then you used the same hand to fix your hair.'],
      ['Gossip voice note. Sent to the owner.', 'Y-2 D2', 'wrongchat gossip', 'shock', 'You sent a gossip voice note to the person it was about.', 'Express delivery.'],
      ['I fell, then walked like it was planned.', 'E2 A1', 'noshame', 'laugh', 'You fell in public, then walked away as if it was choreography.', 'Nine out of ten. You lost a mark on landing.'],
      ['My transfer failed at the counter. Loudly.', 'M2 E-1', 'broke', 'dead', 'Your transfer failed at the counter, loudly.', 'POS machines have no manners.'],
    ] },
    { id: 'e_mute', theme: 'embarrass', q: 'You forgot to mute a call. What did everyone hear?', a: [
      ['Me, insulting the meeting.', 'D2 Y-1 E1', 'hotmic', 'shock', 'You insulted a meeting while you were inside the meeting, unmuted.', 'It was the most useful contribution that day.'],
      ['Me, begging someone on another phone.', 'L3', 'begging', 'love', 'A whole call heard you begging somebody on another phone.', '“Baby, listen.” We all listened.'],
      ['My mother, listing my offences.', 'F1 E-1', 'mumlist', 'cry', 'A whole call heard your mother listing your offences.', 'She had points. We have adopted them.'],
      ['Nothing. I checked mute five times.', 'F-2 D-1 M-1', 'careful', 'sus', 'You check your mute button five times per call.', 'Innocent people check once.'],
    ] },
    { id: 'e_name', theme: 'embarrass', q: 'Someone greeted you warmly. You had no idea who they were. And then?', a: [
      ['“My person!” I still don’t know the name.', 'F1 E1 Y-1', 'lied', 'smirk', 'You shouted “my person!” at somebody whose name you did not know.', 'Your person has no surname.'],
      ['I asked for their name. It was my cousin.', 'E-2 Y-1', 'honest', 'shock', 'You asked somebody for their name, and it was your cousin.', 'The family meeting is on Saturday.'],
      ['We talked for twenty minutes. No clue.', 'G1 E1 A-1', 'bluffed', 'laugh', 'You talked for twenty minutes to avoid asking one person’s name.', 'They have invited you to a wedding. Whose?'],
      ['I faked a phone call and escaped.', 'A3', 'ghosted', 'ghost', 'You faked a phone call to escape a greeting.', 'The phone rang while it was on your ear.'],
    ] },
    { id: 'e_sent', theme: 'embarrass', q: 'What was your biggest “who sent me?” moment of 2026?', a: [
      ['I gave a speech. Nobody asked for one.', 'E3 D1', 'speech', 'rage', 'You gave a speech at an event that did not request one.', '“I will be brief.” You were not.'],
      ['I entered the wrong party and still ate.', 'M-1 E1 G-1', 'gatecrash', 'laugh', 'You entered the wrong party, and you still ate.', 'You are in the family photo. Second row.'],
      ['I confessed my feelings. They said “aww”.', 'L3 E-1', 'aww', 'cry', 'You confessed your feelings and received “aww”.', '“Aww” is a door closing softly.'],
      ['I carried someone’s matter on my head.', 'Y2 D2 G1', 'defended', 'rage', 'You carried a matter that was not yours, on your own head.', 'The owners have settled. You are still carrying it.'],
    ] },

    // Relationships and breakups
    { id: 'l_breakup', theme: 'love', q: 'How did your last breakup, or almost-breakup, end?', a: [
      ['With a long message. Then a longer one.', 'L3', 'paragraph', 'cry', 'Your last breakup ended with a long message, then a longer one.', 'There was a table of contents.'],
      ['We “remained friends”. We are not friends.', 'D1 F1 E1', 'beef', 'side', 'You “remained friends” with an ex, and you are not friends.', 'The friendship is mostly surveillance.'],
      ['Quietly. It hurt, but I needed it.', 'D-2 E-1', 'healed good', 'love', 'You ended something quietly, because you needed to.', 'No joke here. The court stands with you.'],
      ['I stopped replying until they understood.', 'A3 Y-1', 'ghosted redflag', 'ghost', 'You ended it by not replying until they understood.', 'They did not understand. They reported you missing.'],
      ['What breakup? Nobody applied.', 'L-1 E-1', 'single', 'laugh', 'You had no breakup, because there was nobody to break up with.', 'Zero casualties. The court envies you.'],
    ] },
    { id: 'l_rules', theme: 'love', q: 'Which of your own dating rules did you break?', a: [
      ['“I won’t text first.” I texted first. Twice.', 'L2 F2', 'folded', 'love', 'You said you would not text first. You texted first, twice.', 'Technically, the second one was texting second.'],
      ['“No long talking stage.” It is month nine.', 'L2 A1', 'situationship', 'dead', 'Your talking stage has entered month nine.', 'In nine months, other people have made actual humans.'],
      ['“I’ll be honest.” I said “I’m fine”.', 'A2 F1', 'lied', 'sus', 'You promised to be honest, then said “I’m fine”.', '“I’m fine” is perjury.'],
      ['None. I obeyed them all. I am alone.', 'L-2 E1', 'single neverfail', 'side', 'You kept every one of your dating rules, and you are alone with them.', 'The rules are very good company.'],
    ] },

    // Unexpected successes and meaningful breakthroughs. Quoted back as mitigation.
    { id: 'w_win', theme: 'win', q: 'What went right in 2026 that you have not celebrated enough?', a: [
      ['I started earning, or earning better.', 'M-2 E1', 'w_money good', 'money', 'Your money moved forward this year, even if it was small.', 'Court rises. Somebody clap.'],
      ['I left something that was breaking me.', 'L-2 A-1', 'w_left good', 'love', 'You walked away from something that was breaking you.', 'That one took strength. No jokes for ten seconds.'],
      ['I finished something I kept postponing.', 'F-3', 'w_done kept good', 'shock', 'You finished a thing you had been postponing.', 'Finished?! Bring it closer, let us touch it.'],
      ['I survived. That is the whole list.', 'E-2 D-1', 'w_survived good', 'cry', 'You survived 2026, and that was the whole list.', 'Accepted in full. It is enough.'],
    ] },
    { id: 'w_help', theme: 'win', q: 'Who would stand up and speak for you in this court?', a: [
      ['Someone I helped quietly.', 'G3 E-1', 'gave humble good', 'love', 'Somebody you helped quietly would stand up for you.', 'They are already crying. Pass the tissue.'],
      ['My mother. She has prepared notes.', 'Y1 L1', 'mumwitness good', 'judge', 'Your mother would speak for you, with prepared notes.', 'She will also report you. Same speech.'],
      ['My friends. They know too much.', 'Y2 D1', 'mutual good', 'smirk', 'Your friends would speak for you. They also know too much.', 'They have agreed on one story. Almost.'],
      ['Nobody. But I showed up for myself.', 'E-1 Y-1 F-1', 'w_self good', 'cry', 'You showed up for yourself this year, without a witness.', 'Then this court will be your witness.'],
    ] },
    { id: 'w_surprise', theme: 'win', q: 'What did you do this year that surprised even you?', a: [
      ['I said sorry first.', 'E-3 D-1', 'apologised good', 'shock', 'You said sorry first, and surprised yourself.', 'Your ego has requested sick leave.'],
      ['I said “no” and slept well.', 'L-1 M-1 A-1', 'w_no good', 'side', 'You said “no” to somebody and slept well.', 'Eight hours. No guilt. Is that legal?'],
      ['I was brave in a room that scared me.', 'E1 A-2', 'w_brave good', 'love', 'You were brave in a room that scared you.', 'Your knees shook. Your mouth still worked. Respect.'],
      ['I kept a promise nobody was checking.', 'F-3 Y1', 'kept good', 'shock', 'You kept a promise that nobody was checking.', 'We checked. It is real. We are upset.'],
    ] },

    { id: 'x_1am', theme: 'night', q: 'What did you do at 1 a.m. that daylight would not support?', a: [
      ['Texted someone I had blocked.', 'L3 F1', 'ex', 'shock', 'You unblocked somebody at 1 a.m. to text them.', 'You did all that work with your own thumb.'],
      ['Bought something. It surprised me too.', 'M3', 'splurge', 'money', 'You bought something at 1 a.m. and were surprised when it arrived.', 'A gift from you, to you, against you.'],
      ['Fought a stranger online.', 'D3', 'onlinefight', 'rage', 'You lost sleep fighting a stranger online.', 'His picture was a cartoon frog.'],
      ['Slept. Like a citizen.', 'D-1 M-1 E1', 'slept', 'side', 'You claimed to be asleep at 1 a.m. every night of 2026.', 'Your “last seen” disagrees.'],
    ] },

    // Faith: asked ONLY when the player switches it on. Never scored, never quoted, never
    // shared, never in a contradiction. No tradition is assumed and one answer is always "private".
    { id: 'f_carry', theme: 'faith', q: 'What carried you on the hard days of 2026?', a: [
      ['My faith.', '', '', 'love', 'Private (1a).', 'Noted with respect. This one is not scored.'],
      ['My people.', '', '', 'love', 'Private (1b).', 'Noted with respect. Greet them for us.'],
      ['Both, on different days.', '', '', 'love', 'Private (1c).', 'Noted with respect. This one is not scored.'],
      ['I will keep that to myself.', '', '', 'love', 'Private (1d).', 'That is a complete answer. Thank you.'],
    ] },
    { id: 'f_talk', theme: 'faith', q: 'If this year was one long prayer, what was its main word?', a: [
      ['Thank you.', '', '', 'love', 'Private (2a).', 'Noted with respect. This one is not scored.'],
      ['Please.', '', '', 'love', 'Private (2b).', 'Noted with respect. We hope it comes.'],
      ['Why?', '', '', 'love', 'Private (2c).', 'An honest one. No jokes here.'],
      ['That one is private.', '', '', 'love', 'Private (2d).', 'That is a complete answer. Thank you.'],
    ] },
  ];

  // --- FOLLOW-UPS: asked only when an earlier answer opens the door ----------------
  // when: any of these tags.  prio: higher is asked first.
  const followups = [
    { id: 'fu_loan', theme: 'cross', when: 'lent', prio: 7, q: 'That ₦20k they borrowed. Did you let it go?', a: [
      ['Yes. I consider it school fees.', 'G2 E-1', 'released', 'love', 'You wrote off the debt and called it school fees.', 'What was the course? Regret 101?'],
      ['No. I watch their stories in pain.', 'A2 G1', 'silentpain', 'cry', 'You watch your debtor’s stories in silence.', 'They are in Dubai. We saw it too.'],
      ['I sent reminders. With dates.', 'D2', 'invoice', 'rage', 'You sent payment reminders with dates and times.', 'Was there a letterhead?'],
      ['I told our mutual friends instead.', 'D2 Y-2', 'gossip', 'side', 'You reported the matter to everybody except the person involved.', 'Everyone knows. Except them.'],
    ] },
    { id: 'fu_press', theme: 'cross', when: 'announced', prio: 5, q: 'That good deed of yours. How many people know about it?', a: [
      ['Only God. And my followers.', 'E2 G1', 'announced', 'laugh', 'Your kindness was between you, God and your followers.', 'God liked the post.'],
      ['Just the person. I remind them often.', 'E2 D1', 'reminder', 'smirk', 'You remind people of the help you gave them. Often.', 'Is it a gift or a subscription?'],
      ['It came up naturally. Eleven times.', 'E3', 'announced', 'side', 'Your good deed “came up naturally” eleven times.', 'You steered the conversation like a danfo.'],
      ['Nobody. Until this court asked.', 'G2 E-2', 'humble', 'shock', 'You did a kind thing and told nobody until this court asked.', 'Fine. We are slightly moved.'],
    ] },
    { id: 'fu_stingy', theme: 'cross', when: 'stingy', prio: 7, q: 'The week you didn’t share, what did you spend on yourself?', a: [
      ['More than the thing they needed.', 'M2 G-2', 'selfspend', 'shock', 'You spent more on yourself that week than the thing they needed.', 'Please read that answer again. Slowly.'],
      ['Just suya. Suya doesn’t count.', 'M1 G-1', 'selfspend', 'laugh', 'You told this court that suya “doesn’t count”.', 'It counts. It has a price.'],
      ['Nothing. I was truly broke.', 'G1 E-1', 'truebroke', 'cry', 'You were truly broke, and nobody believed you.', 'The court hugs you. Briefly.'],
      ['On advice of my lawyer, no comment.', 'E2 A1', 'nocomment', 'sus', 'Asked about your spending, you said “no comment”.', 'You do not have a lawyer.'],
    ] },
    { id: 'fu_broke', theme: 'cross', when: 'broke nocheck managing', prio: 6, q: 'When the money finished, who got the call?', a: [
      ['Mummy. With the small voice.', 'M1 L1', 'mummy', 'cry', 'You called your mother with the small voice.', 'She knew from “hello”.'],
      ['A loan app. We are now family.', 'M3', 'loanapp', 'money', 'A loan app has your number, and your aunty’s number.', 'They have saved you as “My Pikin”.'],
      ['A friend. I still haven’t paid.', 'M1 F3', 'owes', 'side', 'You owe a friend money and you both know it.', 'They are reading your posts with interest.'],
      ['Nobody. Garri and confidence.', 'M-1 E1', 'garri', 'laugh', 'You survived on garri and confidence and told nobody.', 'With or without groundnut? It matters.'],
    ] },
    { id: 'fu_budget', theme: 'cross', when: 'budget', prio: 6, q: 'This your discipline. How many times did it fail?', a: [
      ['Never. I am that person.', 'M-2 E2', 'neverfail', 'sus', 'You swore your financial discipline never failed once.', 'We don’t like you, but we respect you.'],
      ['It has a “miscellaneous” column. It won.', 'M2', 'fakebudget', 'money', 'Your budget had a “miscellaneous” column, and it swallowed the rest.', 'Miscellaneous is a lifestyle now.'],
      ['Every weekend. Weekdays are clean.', 'M2 F1', 'fakebudget', 'laugh', 'Your discipline worked Monday to Friday only.', 'So the discipline has office hours.'],
      ['Once. We don’t talk about Detty December.', 'M2 E-1', 'fakebudget', 'dead', 'One Detty December destroyed eleven months of discipline.', 'Eleven months. One DJ.'],
    ] },
    { id: 'fu_ex', theme: 'cross', when: 'ex paragraph', prio: 6, q: 'The person you can’t leave alone: what keeps pulling you back?', a: [
      ['They said “hey stranger” at 1 a.m.', 'L3', 'heystranger', 'love', 'Two words at 1 a.m. destroyed all your healing.', 'Two words. Your therapist wept.'],
      ['For closure. I’ve collected it four times.', 'L3 E1', 'closure', 'cry', 'You have collected closure from the same person four times.', 'Is it closure or a subscription?'],
      ['I never left. I only announced it.', 'L2 F2', 'announcedexit', 'laugh', 'You announced your exit and never actually left.', 'Press release without movement.'],
      ['I didn’t go back. Growth.', 'L-3 E1', 'growth', 'shock', 'You did not go back. The court is as surprised as you.', 'Growth! Somebody ring the bell.'],
    ] },
    { id: 'fu_situ', theme: 'cross', when: 'situationship', prio: 6, q: 'When it was time to ask “what are we?”, what happened?', a: [
      ['They said “let’s just flow.” I flowed.', 'L3', 'flowed', 'cry', 'They said “let’s just flow” and you flowed.', 'You flowed into the Atlantic.'],
      ['I am the one who said “let’s just flow”.', 'A3 L-1', 'redflag', 'smirk', 'You are the inventor of “let’s just flow”.', 'The suspect was in the room all along.'],
      ['Nobody asked. We are both afraid.', 'A2 L1', 'scared', 'side', 'Two adults were both too scared to ask one question.', 'Two adults. With jobs.'],
      ['I ended it. Three separate times.', 'L2 F2', 'announcedexit', 'laugh', 'You ended the same situationship three separate times.', 'Season 4 is loading.'],
    ] },
    { id: 'fu_advice', theme: 'cross', when: 'single taken', prio: 4, q: 'Who did you give relationship advice to?', a: [
      ['Everybody. I’m very wise.', 'E3', 'adviser', 'sus', 'You gave relationship advice to everybody. Nobody checked your licence.', 'Certified by who?'],
      ['Strangers online. With confidence.', 'E2 D2', 'adviser onlinefight', 'laugh', 'You told strangers online to leave their partners.', '“Leave him.” You didn’t finish reading.'],
      ['One friend. They ignored me and cried.', 'Y2', 'goodadvice', 'cry', 'You gave a friend good advice and then stayed for the crying.', 'You bought the tissue too. Noted.'],
      ['Nobody. I know my limits.', 'E-3', 'honest', 'love', 'You gave nobody relationship advice because you know yourself.', 'Growth. Or fear. Both are fine.'],
    ] },
    { id: 'fu_redflag', theme: 'cross', when: 'redflag', prio: 6, q: 'The person you stressed: what did they say was the problem?', a: [
      ['That I don’t communicate. I didn’t reply.', 'A3', 'ghosted', 'ghost', 'They said you don’t communicate. You did not reply.', 'You proved their point in real time.'],
      ['That I’m never wrong. Which is correct.', 'E3', 'neverwrong', 'smirk', 'They said you think you are never wrong. You agreed.', 'Even this file is afraid of you.'],
      ['I don’t know. I was blocked by then.', 'A1 E1 D1', 'blocked', 'dead', 'You found out about the breakup through a block.', 'One grey tick. That is a full sentence.'],
      ['They had a list. It was fair.', 'E-3', 'honest', 'cry', 'They presented a list of your faults and you found it fair.', 'Was it alphabetical?'],
    ] },
    { id: 'fu_sorry', theme: 'cross', when: 'wrongstrong', prio: 7, q: 'The argument you were losing. Did you ever apologise?', a: [
      ['I sent a meme. That is my apology.', 'A1 E1', 'memeapology', 'laugh', 'You apologised with a meme.', 'The cat in the meme looked sorrier than you.'],
      ['They apologised. I accepted.', 'E3 D1', 'stoleapology', 'shock', 'You were wrong, and THEY apologised to you.', 'This is robbery. With witnesses.'],
      ['Yes. After 4 to 6 working days.', 'E-2', 'lateapology', 'smirk', 'Your apology took 4 to 6 working days to process.', 'Did it come with a tracking number?'],
      ['Never. We just moved on.', 'A3', 'swept', 'side', 'You never apologised. You both just started acting normal.', 'The matter is under the carpet. The carpet is high.'],
    ] },
    { id: 'fu_beef', theme: 'cross', when: 'beef', prio: 6, q: 'What started the longest beef?', a: [
      ['Real betrayal. I have documents.', 'D1 Y1', 'documents', 'rage', 'You keep documents on people. Actual documents.', 'Is there an index? Of course there is.'],
      ['They ignored my birthday.', 'D3 E1', 'petty', 'rage', 'You started a cold war over a birthday message.', 'Not even a “HBD”. War.'],
      ['I forget. But the anger is intact.', 'D3', 'petty', 'laugh', 'You forgot the offence and kept the anger.', 'The file is empty but the case is open.'],
      ['Money. It is always money.', 'D1 M1', 'moneybeef', 'money', 'Your longest beef has a figure attached to it.', 'How much? No, don’t tell us. Tell them.'],
    ] },
    { id: 'fu_unread', theme: 'cross', when: 'ghosted', prio: 5, q: 'How old is your oldest unanswered message?', a: [
      ['A few days. I was gathering strength.', 'A1', 'slowreply', 'side', 'You needed several days of strength to reply to “hi”.', 'It said “hi”. Just “hi”.'],
      ['Months. It’s too late to be normal.', 'A3', 'fossil', 'ghost', 'You have messages so old that replying would be suspicious.', 'At this point, send flowers.'],
      ['There’s a “Happy New Year” from January.', 'A3 F1', 'fossil', 'dead', 'You have an unanswered “Happy New Year” from January 2026.', 'Hold on. You can reuse it next week.'],
      ['I just replied one. This game scared me.', 'A1 E-2', 'honest', 'love', 'You replied to an old message because a cartoon shouted at you.', 'We are changing lives here.'],
    ] },
    { id: 'fu_excuse', theme: 'cross', when: 'liedway', prio: 5, q: 'You said “on my way”. What excuse came next?', a: [
      ['Traffic. On a Sunday.', 'F2', 'lied', 'smirk', 'You blamed traffic on a Sunday morning.', 'Even the road was in church.'],
      ['Third Mainland Bridge. I was in Ibadan.', 'F3 E1', 'lied', 'shock', 'You blamed Third Mainland Bridge from another state.', 'That is a very long bridge.'],
      ['The truth. They got angrier.', 'E-2', 'honest', 'cry', 'You told the truth about being late and it made things worse.', 'Honesty: zero stars on Google.'],
      ['None. I arrived like I was early.', 'E3 F1', 'noshame', 'laugh', 'You arrived two hours late and asked “have you people started?”', 'They had finished. You ate leftovers.'],
    ] },
    { id: 'fu_gist', theme: 'cross', when: 'gossip betrayed leaked twoface', prio: 7, q: 'When you shared that gist, how did you start?', a: [
      ['“Please don’t tell anybody.”', 'Y-2', 'gister', 'side', 'You began a leak with “please don’t tell anybody”.', 'The official password of all leaks.'],
      ['“I’m not gossiping, I’m just worried.”', 'Y-1 E3', 'worried', 'sus', 'You gossiped and described it as “being worried”.', 'So worried you told nine people.'],
      ['Six-minute voice note. With sound effects.', 'D3 Y-1', 'podcast', 'laugh', 'You recorded a six-minute voice note about someone else’s life.', 'Where can we subscribe?'],
      ['I didn’t start it. I added context.', 'E2 Y-1', 'context', 'smirk', 'You did not start the gossip. You only “added context”.', 'You added a sequel.'],
    ] },
    { id: 'fu_defend', theme: 'cross', when: 'defended vault', prio: 5, q: 'And who defended YOU this year?', a: [
      ['The same people. We are locked in.', 'Y2 E-1', 'mutual', 'love', 'Your people defended you back.', 'The court is emotional. Give us a minute.'],
      ['Nobody. I’m doing unpaid work.', 'Y2 L1', 'unpaid', 'cry', 'You defended everybody, and nobody defended you.', 'You need a union.'],
      ['Me. In the shower. I won.', 'D1 E2', 'shower', 'laugh', 'You won every argument of 2026 in the shower.', 'The shampoo bottle was convinced.'],
      ['I haven’t checked. I’m scared to.', 'A2 E-1', 'scared', 'ghost', 'You are afraid to find out who defended you.', 'We checked. Drink water first.'],
    ] },
    { id: 'fu_proof', theme: 'cross', when: 'kept punctual apologised peaceful', prio: 3, q: 'You are looking too clean. What are you hiding?', a: [
      ['Nothing. Some of us are just good.', 'E3', 'neverwrong', 'sus', 'Asked what you were hiding, you said “some of us are just good”.', 'That is exactly what a guilty person would say.'],
      ['I judge people silently. All day.', 'E2 D1', 'judge', 'smirk', 'You judge people silently, all day, for free.', 'We are colleagues, then.'],
      ['One small thing. It’s not small.', 'E-2 F1', 'honest', 'shock', 'You confessed to “one small thing” that is not small.', 'We heard it from here.'],
      ['I’m tired. Being good is exhausting.', 'G1 Y1 E-1', 'tired', 'cry', 'You are tired from being the responsible one.', 'Sit down. Who has been leaning on you?'],
    ] },
  ];

  // --- WILDCARDS: eligible at any follow-up step, at low priority -------------------
  const wildcards = [
    { id: 'x_advice', theme: 'cross', q: 'Which advice did you give and refuse to use?', a: [
      ['“Know your worth.”', 'L2 E1', 'adviser', 'cry', 'You told people “know your worth” during a clearance sale on yours.', 'Buy one, get you free.'],
      ['“Save before you spend.”', 'M2 E1', 'adviser', 'money', 'You preached saving with an empty account.', 'Motivational speaking on zero balance.'],
      ['“Communication is key.”', 'A2 E1', 'adviser', 'ghost', 'You said “communication is key” with 47 unread chats.', 'So where did you keep the key?'],
      ['“Protect your peace.”', 'D2 E1', 'adviser', 'rage', 'You said “protect your peace”, then went to look for trouble.', 'You disturbed your own peace.'],
    ] },
    { id: 'x_record', theme: 'cross', q: 'Enter one more decision into the record.', a: [
      ['I said “I’ll handle it.” I didn’t.', 'F3 G1', 'flopped', 'dead', 'You said “I’ll handle it”. It was not handled.', 'It is still there. Unhandled.'],
      ['Posted it. Deleted it. Screenshots exist.', 'D2', 'screenshot', 'shock', 'You deleted a post after the screenshots had travelled.', 'It has reached Canada.'],
      ['I said yes. I meant no. I did neither.', 'F2 A2', 'noshow', 'side', 'You said yes, meant no, and did neither.', 'Three positions. One mouth.'],
      ['I have no regrets.', 'E3', 'neverwrong', 'sus', 'Asked about regrets, you had none.', 'We have some for you. Free.'],
    ] },
  ];

  const plea = { id: 'plea', theme: 'plea', q: 'The file is complete. How do you plead?', a: [
    ['Not guilty. I was misquoted.', 'E3', 'plea_not', 'shock', 'You pleaded not guilty. You wrote these answers yourself.', ''],
    ['Guilty. But they started it.', 'D2 E1', 'plea_but', 'side', 'You pleaded guilty and blamed somebody else.', ''],
    ['Guilty. Please be gentle.', 'E-3', 'plea_guilty', 'cry', 'You pleaded guilty and asked for mercy.', ''],
    ['I want to call my mother.', 'A2 L1', 'plea_mum', 'cry', 'Asked to plead, you tried to call your mother.', ''],
  ] };

  // --- CONTRADICTIONS: [tagA, tagB, priority, line].  Both sides are quoted from answers. ---
  const contradictions = [
    ['claim_problem', 'plea_not', 10, 'You opened with “I was the problem” and closed with “not guilty”. That is one person. In two minutes.'],
    ['claim_give', 'stingy', 10, 'The generous one? With which generosity?'],
    ['claim_loyal', 'betrayed', 10, 'With this type of loyalty, your friends do not need enemies.'],
    ['claim_loyal', 'leaked', 10, 'You are loyal to the gist. The friend is separate.'],
    ['claim_peace', 'wrongstrong', 10, 'You don’t do wahala. Wahala does you, and you assist it.'],
    ['claim_peace', 'beef', 10, 'A peaceful person with this many open cases is called a warlord.'],
    ['claim_disc', 'broke', 10, 'The discipline and the money left together.'],
    ['claim_loyal', 'twoface', 9, 'Loyal in public. Prosecutor in private.'],
    ['claim_loyal', 'gossip', 9, 'Loyal, but with a notebook.'],
    ['claim_disc', 'nocheck', 9, 'Discipline is when you can look at the balance. You could not.'],
    ['claim_disc', 'splurge', 9, 'That purchase was not in the discipline.'],
    ['claim_peace', 'subtweet', 9, 'Peace does not post a status for one viewer.'],
    ['claim_peace', 'onlinefight', 9, 'You kept the peace offline and took the war to the internet.'],
    ['claim_peace', 'firestarter', 9, 'You don’t do wahala. You supply it wholesale.'],
    ['claim_disc', 'loanapp', 9, 'The loan app also thought you were disciplined.'],
    ['claim_disc', 'monday', 9, 'Discipline has been postponed 52 times.'],
    ['claim_disc', 'liedway', 8, 'A disciplined person would have been standing up, at least.'],
    ['claim_disc', 'flopped', 8, 'Discipline attended the launch and missed the event.'],
    ['claim_give', 'selfspend', 8, 'You were generous. The beneficiary was you.'],
    ['claim_give', 'owes', 8, 'You are generous with money that belongs to your friend.'],
    ['claim_loyal', 'ghosted', 8, 'Loyal people usually reply.'],
    ['claim_loyal', 'noshow', 8, 'They waited for the loyal one. The loyal one was not coming.'],
    ['stoleapology', 'plea_not', 8, 'You collected an apology for your own offence, and you still want acquittal.'],
    ['gave', 'owes', 8, 'Giving with one hand, owing with the other. Charity on credit.'],
    ['taken', 'ex', 8, 'Somebody is enduring you, and you were unblocking somebody else?'],
    ['growth', 'ex', 8, 'Growth that still has their number is not growth.'],
    ['adviser', 'situationship', 8, 'You are advising people from inside the hole.'],
    ['adviser', 'ex', 8, 'Your advice is excellent. Have you met it?'],
    ['adviser', 'paragraph', 8, 'You advise others to be calm, then send essays.'],
    ['budget', 'fakebudget', 7, 'The budget exists. So does the crime.'],
    ['budget', 'splurge', 7, 'The budget did not approve that purchase.'],
    ['apologised', 'plea_not', 7, 'You can apologise mid-fight, but not to this court?'],
    ['peaceful', 'plea_but', 7, 'Your heart is clean, but “they started it”. Who is they?'],
    ['peaceful', 'onlinefight', 7, 'No enemies in real life. Online is a different country.'],
    ['honest', 'lied', 7, 'You tell the truth every time, except when it matters.'],
    ['honest', 'liedway', 7, 'So honest about everything. Except your location.'],
    ['honest', 'plea_not', 7, 'You were honest until the judge asked.'],
    ['defended', 'ghosted', 7, 'You will fight for your friends, but you will not reply them.'],
    ['vault', 'ghosted', 7, 'Your secrets are safe with you. So are their unread messages.'],
    ['defended', 'gossip', 7, 'You defended one friend and leaked another.'],
    ['vault', 'gossip', 7, 'One secret was safe with you. The other one got a tour.'],
    ['gave', 'plea_not', 6, 'A giver AND innocent? Leave some virtues for others.'],
    ['claim_problem', 'gave', 6, 'You called yourself the problem, but you are the one people run to.'],
    ['claim_problem', 'vault', 6, 'You said you were the problem, yet your friends’ secrets are safe with you.'],
    ['claim_problem', 'defended', 6, 'The self-declared problem was out there defending people.'],
    ['claim_problem', 'apologised', 6, 'Real problems do not apologise mid-argument. You are a fake villain.'],
    ['stingy', 'plea_not', 6, 'Not guilty? The person you left hanging would like to speak.'],
    // New themes
    ['claim_give', 'vanished', 10, 'Generosity does not hide in a toilet.'],
    ['claim_loyal', 'wrongchat', 10, 'Loyal, but you delivered the evidence to them yourself.'],
    ['claim_peace', 'hottake', 9, 'You don’t do wahala. You only review it, without watching it.'],
    ['claim_peace', 'burner', 9, 'A peaceful person does not need a second account for war.'],
    ['claim_loyal', 'robotsorry', 8, 'Loyal enough to apologise. Not loyal enough to type it.'],
    ['claim_disc', 'folded', 8, 'The discipline lasted until your phone was near your hand.'],
    ['claim_disc', 'owes', 8, 'Discipline includes paying people back. It is in the syllabus.'],
    ['claim_give', 'invoice', 8, 'The generous one also keeps invoices.'],
    ['peaceful', 'wrongstrong', 8, 'Such a calm person. So who was that in the argument?'],
    ['apologised', 'wrongstrong', 8, 'You can say sorry first, and you can fight while wrong. Pick one ringtone.'],
    ['kept', 'noshow', 8, 'You keep promises. The one about coming was not included.'],
    ['kept', 'liedway', 7, 'You keep promises. Just not the ones about your location.'],
    ['humble', 'stingy', 8, 'You help people quietly. So quietly that this one never heard.'],
    ['neverwrong', 'apologised', 7, 'You are never wrong, but you apologised. For what?'],
    ['w_brave', 'ghosted', 7, 'Brave in a frightening room. Defeated by a conversation.'],
    ['claim_peace', 'gossip', 7, 'You don’t do wahala. You only forward it.'],
    ['claim_disc', 'onlinefight', 7, 'Discipline is closing the app. You opened a case.'],
    ['claim_disc', 'situationship', 7, 'Everything was disciplined, except the heart.'],
    ['claim_loyal', 'hotmic', 7, 'Loyal, until the microphone was on.'],
    ['claim_peace', 'ghosted', 6, 'That is not peace. That is hiding.'],
    ['claim_give', 'liedway', 6, 'You gave freely this year. Mostly false locations.'],
    ['claim_loyal', 'liedway', 6, 'Loyal people also arrive.'],
    ['claim_give', 'announced', 6, 'Generous, with a media team.'],
    ['claim_problem', 'peaceful', 6, 'Real problems are not this calm. Check your results again.'],
    ['claim_problem', 'punctual', 6, 'The self-declared problem was early. Somebody has misled this court.'],
    ['claim_peace', 'liedway', 5, 'You keep the peace by lying about where you are.'],
    ['claim_problem', 'good', 4, 'You called yourself the problem, then submitted proof of growth. Lawyers hate this.'],
    ['claim_give', 'plea_not', 4, 'Generous with everything, except the truth.'],
    ['claim_peace', 'plea_but', 5, 'A peaceful person does not finish with “they started it”.'],
    ['claim_loyal', 'plea_but', 5, 'Loyal to your people, until it was time to share the blame.'],
    ['claim_disc', 'plea_mum', 5, 'All that discipline, and the emergency plan is still Mummy.'],
  ];

  // --- ARCHETYPES (30). v = target trait direction; tags = bonus evidence. ----------
  // bias values are calibrated by scripts/audit-balance.js so no verdict dominates.
  const archetypes = [
    { id: 'ghost', title: 'The Ghost of Group Chats', charge: 'First-degree ghosting', face: 'ghost', v: 'A3', tags: 'ghosted lurker fossil',
      accuse: 'You did not leave people. You simply became weather: sometimes there, mostly not, no explanation.',
      notes: [['ghosted', 'And you did it with the calm of somebody paying light bill.'], ['lurker', 'You were present the whole time. That is the frightening part.']],
      redeem: 'When you finally appear, you are actually sweet company.',
      warn: 'In 2027, reply one message a day. “Seen” is not a personality.',
      caption: 'I’ve been convicted of first-degree ghosting. If you’re reading this, I saw your message.' },
    { id: 'atm', title: 'The People’s ATM', charge: 'Giving without collateral', face: 'cry', v: 'G3 M2 E-1', tags: 'gave released humble silentpain',
      accuse: 'You are not rich. You are just unable to say no, and people have noticed.',
      notes: [['gave', 'When they needed help, your hand moved before your brain.'], ['claim_give', 'You said you were the generous one. For once, the file agrees.']],
      redeem: 'Somebody ate this year because of you. That is not a small thing.',
      warn: 'In 2027, “I don’t have” is a complete sentence. Practise in the mirror.',
      caption: 'Verdict: I am an ATM with feelings. Please stop inserting your problems.' },
    { id: 'aproko', title: 'Aproko Bureau Chief', charge: 'Unlicensed broadcasting', face: 'laugh', v: 'Y-3 D2', tags: 'gossip leaked podcast gister wrongchat',
      accuse: 'Nothing happened in 2026 without your coverage. You had sources. You had voice notes. You had a sequel.',
      notes: [['gossip', 'You did not start every story. You only made sure nobody missed one.'], ['wrongchat', 'You even delivered one to the owner. That is customer service.']],
      redeem: 'You are never boring, and your facts are annoyingly correct.',
      warn: 'In 2027, let one secret die of natural causes.',
      caption: 'I’ve been found guilty of unlicensed broadcasting. My lawyer says don’t talk. Anyway, so basically…' },
    { id: 'minister', title: 'Minister of Reckless Spending', charge: 'Misappropriation of own funds', face: 'money', v: 'M3 E1', tags: 'broke splurge selfspend fakebudget',
      accuse: 'You did not lose money. You chased it out of the house and locked the door.',
      notes: [['splurge', 'One purchase alone has its own folder in this court.'], ['broke', 'The money did not finish. It fled.']],
      redeem: 'You know how to enjoy life, and people around you enjoy it too.',
      warn: 'In 2027, let the salary sleep one night in the account. Just one.',
      caption: 'The court says I embezzled my own salary. I would like to appeal, but the filing fee…' },
    { id: 'san', title: 'Senior Advocate of Being Wrong', charge: 'Being wrong at high volume', face: 'rage', v: 'D2 E3', tags: 'wrongstrong stoleapology',
      accuse: 'You lost every argument on facts and won all of them on stamina.',
      notes: [['wrongstrong', 'You knew you were wrong and still called for a second round.'], ['speech', 'You also gave a speech nobody ordered. The pattern is clear.']],
      redeem: 'If you are ever on someone’s side, that person is safe.',
      warn: 'In 2027, try “you’re right”. It is two words. Nobody has died from it.',
      caption: 'Convicted of being wrong at high volume. I disagree, and I will be saying it LOUDLY.' },
    { id: 'intern', title: 'Unpaid Intern of Love', charge: 'Loving without a contract', face: 'cry', v: 'L3 E-1', tags: 'situationship flowed scared aww begging',
      accuse: 'You did a full year of relationship duties without a title, a salary or an end date.',
      notes: [['situationship', 'The position has no name, and you have still not missed one day of work.'], ['aww', 'They said “aww”. You put it on your CV.']],
      redeem: 'You love properly. The posting was wrong, not the heart.',
      warn: 'In 2027, no more probation. Offer letter or nothing.',
      caption: 'Verdict: unpaid intern of love. 12 months’ experience, no title, no reference letter.' },
    { id: 'recycler', title: 'Ex Recycling Plant', charge: 'Returning to the scene of the crime', face: 'love', v: 'L3 F2', tags: 'ex heystranger closure announcedexit folded',
      accuse: 'You did not move on. You moved around, and somehow arrived at the same person.',
      notes: [['paragraph', 'And you go back with full documentation.'], ['folded', 'You broke the “I won’t text first” law, which you wrote.']],
      redeem: 'You see the best in people. Even the ones you have already reviewed.',
      warn: 'In 2027, an ex is a full stop. You have been using them as a comma.',
      caption: 'I’ve been classified as an Ex Recycling Plant. Doing my part for the environment.' },
    { id: 'onmyway', title: 'Commander, On-My-Way Forces', charge: 'False declaration of location', face: 'smirk', v: 'F3', tags: 'liedway lied noshow noshame',
      accuse: 'In 2026 you said “five minutes” so many times that it is now a unit of deception.',
      notes: [['liedway', 'Your bed has heard more “I’m on my way” than any road in Nigeria.'], ['noshow', 'In one matter, you are still technically on the way.']],
      redeem: 'When you finally arrive, the event starts properly.',
      warn: 'In 2027, say “on my way” only when both legs are involved.',
      caption: 'Found guilty of false declaration of location. I’ll explain everything. I’m on my way.' },
    { id: 'saint', title: 'Suspiciously Clean Saint', charge: 'Being too innocent to be innocent', face: 'sus', v: 'D-2 M-1 F-2 L-1 E2', tags: 'kept peaceful punctual neverfail slept careful',
      accuse: 'We searched your whole file and found nothing. That is exactly what worries us.',
      notes: [['careful', 'Even your mute button is supervised.'], ['peaceful', 'You had a chance to fight, and you drank water or let it go. Who does that?']],
      redeem: 'You really did behave. It is irritating, but it is true.',
      warn: 'In 2027, commit one small offence. For balance.',
      caption: 'The audit found nothing on me and they’re calling it “suspicious”. I can’t win.' },
    { id: 'warlord', title: 'Peace Ambassador With 14 Enemies', charge: 'Keeping the peace by force', face: 'side', v: 'D3 A1', tags: 'claim_peace beef documents',
      accuse: 'You keep saying “I don’t want wahala” to people who were just sitting down.',
      notes: [['beef', 'You have opponents who do not know the match has started.'], ['burner', 'You also deployed troops from a second account.']],
      redeem: 'You have standards, and you do not pretend to like people.',
      warn: 'In 2027, close two cases. Any two. The registry is full.',
      caption: 'I came to this audit as a peaceful person. They found 14 open cases.' },
    { id: 'pr', title: 'Charity Begins on Status', charge: 'Generosity with press coverage', face: 'smirk', v: 'G2 E3', tags: 'announced claim_give',
      accuse: 'Your left hand did not just see what your right hand did. It got a video, a caption and a repost.',
      notes: [['announced', 'The announcement was longer than the help.'], ['speech', 'You also found a microphone, as expected.']],
      redeem: 'The cameras were on, but the help was real.',
      warn: 'In 2027, help one person and tell nobody. Not even us.',
      caption: 'Convicted of generosity with press coverage. Anyway, please repost.' },
    { id: 'stingy', title: 'Commissioner for Stinginess', charge: 'Hoarding in a time of need', face: 'side', v: 'G-3', tags: 'stingy selfspend nocomment vanished',
      accuse: 'People asked you for help and you gave them weather updates about how tight things are.',
      notes: [['vanished', 'The bill came, and you relocated to the toilet.'], ['selfspend', 'And in that same week, you found money for yourself.']],
      redeem: 'You are the only one in your circle with actual savings.',
      warn: 'In 2027, release something. Anything. Even advice with rice.',
      caption: 'The audit called me Commissioner for Stinginess. I would tag you, but data is money.' },
    { id: 'agent', title: 'The Double Agent', charge: 'Operating two loyalties on one SIM', face: 'sus', v: 'Y-3 E2', tags: 'twoface betrayed worried context hotmic burner',
      accuse: 'You were on everybody’s side this year. That is the problem. There were two sides.',
      notes: [['burner', 'You even have a second account, so both of you can disagree.'], ['hotmic', 'Then the microphone was on, and everybody met the other you.']],
      redeem: 'You understand everyone’s point of view. Sometimes in the same hour.',
      warn: 'In 2027, pick one side and stay there for a full weekend.',
      caption: 'Verdict: Double Agent. I agree with the judge. I also agree with you.' },
    { id: 'rideordie', title: 'Ride or Die (Mostly Die)', charge: 'Excessive loyalty in a built-up area', face: 'rage', v: 'Y3 D2', tags: 'defended documents mutual',
      accuse: 'You entered fights that were not yours, with facts nobody gave you, for people who had already settled.',
      notes: [['defended', 'You carried a case that already had an owner.'], ['mutual', 'Luckily, your people carry you back.']],
      redeem: 'Everybody deserves one friend like you. Most people have none.',
      warn: 'In 2027, ask “do you want help or do you want peace?” before you remove your slippers.',
      caption: 'Guilty of excessive loyalty. If they fight you, they fight me. If you settle, please inform me.' },
    { id: 'therapist', title: 'The Unlicensed Therapist', charge: 'Practising wisdom without a permit', face: 'smirk', v: 'E3 L2', tags: 'adviser judge',
      accuse: 'You fixed everybody’s life in 2026 except the one with your name on it.',
      notes: [['adviser', 'The advice was excellent. You simply were not in the audience.'], ['judge', 'You also observe everybody quietly, like a consultant.']],
      redeem: 'Your advice is genuinely good. That is what makes this painful.',
      warn: 'In 2027, screenshot your own advice and send it to yourself.',
      caption: 'Convicted of practising wisdom without a permit. My DMs are open. My life is not.' },
    { id: 'monday', title: 'CEO, Starting-On-Monday Ltd', charge: 'Obtaining motivation by false pretence', face: 'dead', v: 'F3 M-1 E1', tags: 'monday flopped mumlist',
      accuse: 'You launched nine new versions of yourself this year. None of them came to work.',
      notes: [['flopped', 'There was a plan. Nobody has seen it since.'], ['mumlist', 'Your mother has a list of these, and she reads it aloud.']],
      redeem: 'You never stop believing you can change. One day it will be true by accident.',
      warn: 'In 2027, start on a Wednesday. Confuse the devil.',
      caption: 'The audit made me CEO of Starting-On-Monday Ltd. We resume in January.' },
    { id: 'loan', title: 'Loan App Royalty', charge: 'Living on future money', face: 'money', v: 'M3 F2', tags: 'loanapp owes mummy',
      accuse: 'You spent January’s money in December, and we are not even talking about this January.',
      notes: [['owes', 'Somebody is still waiting for their money.'], ['broke', 'Even the counter knows your financial position.']],
      redeem: 'You are resourceful. No door has ever stayed closed on you.',
      warn: 'In 2027, pay one person back without being reminded. Watch them faint.',
      caption: 'I’ve been crowned Loan App Royalty. If they call you, you don’t know me.' },
    { id: 'accountant', title: 'Accountant of Other People’s Enjoyment', charge: 'Excessive financial sense', face: 'side', v: 'M-3 D1', tags: 'budget invoice treasurer garri w_money',
      accuse: 'You went to every outing with a calculator in your heart and pain in your eyes.',
      notes: [['invoice', 'You removed the coleslaw from your bill. We respect it. We fear it.'], ['gatecrash', 'You even found a party with a food budget of zero.']],
      redeem: 'When everybody is broke in January, they will be calling you.',
      warn: 'In 2027, buy one useless thing. Let the money know you are still in charge.',
      caption: 'Guilty of excessive financial sense. I enjoyed 2026. I have the receipts. All of them.' },
    { id: 'softlife', title: 'Soft Life, Hard Landing', charge: 'Enjoyment beyond means', face: 'laugh', v: 'M2 L2', tags: 'splurge heystranger mummy',
      accuse: 'You followed your heart and your heart does not check prices.',
      notes: [['splurge', 'One of those purchases is still looking at you.'], ['gave', 'You paid for other people’s soft life too.']],
      redeem: 'You made memories. Expensive ones, but memories.',
      warn: 'In 2027, romance and finance should not share a password.',
      caption: 'Verdict: soft life, hard landing. The year was sweet. The landing was on my face.' },
    { id: 'petty', title: 'Controller of Petty Affairs', charge: 'Grudge storage beyond permitted size', face: 'rage', v: 'D3 E1', tags: 'petty onlinefight screenshot documents',
      accuse: 'You remember what they wore, what they said, and the exact tone. You forgot only the reason.',
      notes: [['onlinefight', 'You have fought people whose real faces you have never seen.'], ['beef', 'Some of your enemies are only finding out from this verdict.']],
      redeem: 'Your memory is world class. Imagine it on useful things.',
      warn: 'In 2027, let one thing pass. It will feel like surgery.',
      caption: 'Convicted of illegal grudge storage. I will remember this verdict. I remember everything.' },
    { id: 'redflag', title: 'Red Flag, Extra Large', charge: 'Emotional hit and run', face: 'smirk', v: 'A2 L-2 D1', tags: 'redflag blocked neverwrong',
      accuse: 'People came to you with butterflies and left with podcasts.',
      notes: [['redflag', 'You raised the flag, ironed it, and stood beside it.'], ['ghosted', 'Your closing statement was silence.']],
      redeem: 'At least you know it. Most flags think they are curtains.',
      warn: 'In 2027, say what you want before someone buys you a birthday cake.',
      caption: 'The audit says I’m a red flag, extra large. Available in all sizes. Handle with care.' },
    { id: 'main', title: 'Main Character, No Supporting Cast', charge: 'Overacting in a group project', face: 'smirk', v: 'E3 Y-1 G-1', tags: 'neverwrong noshame plea_not speech',
      accuse: 'You narrated 2026 as if the rest of us were extras. Some of us had lines.',
      notes: [['noshame', 'You fell or arrived late, and somehow it was a performance.'], ['speech', 'There was a speech. There is always a speech.']],
      redeem: 'Your confidence is a public service. The room is awake when you enter.',
      warn: 'In 2027, ask somebody “how are you?” and wait for the answer.',
      caption: 'Verdict: Main Character, No Supporting Cast. Thank you all for appearing in my year.' },
    { id: 'arsonist', title: 'Starts Fire, Mutes Chat', charge: 'Arson of a group chat', face: 'laugh', v: 'D3 A2', tags: 'firestarter hottake swept burner',
      accuse: 'You dropped one sentence, watched thirty people fight, and went to make noodles.',
      notes: [['hottake', 'You reviewed something you did not watch. With confidence.'], ['burner', 'Part of the fire was set from your other account.']],
      redeem: 'Without you, that group chat would have died in March.',
      warn: 'In 2027, stay for the fire you started. Bring water.',
      caption: 'Guilty of group chat arson. Anyway, who saw what happened yesterday? (muted for 8 hours)' },
    { id: 'delulu', title: 'Permanent Secretary, Delulu Affairs', charge: 'Building castles on “lol”', face: 'love', v: 'L3 E2', tags: 'paragraph closure subtweet drafts',
      accuse: 'They said “lol” and you heard wedding bells, a hall in Lekki and three children.',
      notes: [['paragraph', 'You sent chapters to somebody who needed one line.'], ['subtweet', 'You posted for one viewer. The other viewers are worried about you.']],
      redeem: 'You are hopeful in this economy. That is practically a superpower.',
      warn: 'In 2027, wait for a full sentence before you name the children.',
      caption: 'I’ve been appointed Permanent Secretary, Delulu Affairs. They viewed my story, so it’s serious.' },
    { id: 'yesyes', title: 'Yes to Everybody, Present for Nobody', charge: 'Over-subscription of self', face: 'dead', v: 'G2 F2 A2', tags: 'noshow scared slowreply bluffed robotsorry',
      accuse: 'You said yes to everyone, then hid from all of them in the same blanket.',
      notes: [['noshow', 'Food was kept for you. The food also waited.'], ['bluffed', 'You will even talk to a stranger rather than disappoint them.']],
      redeem: 'You truly wanted to help every single person. There is just one of you.',
      warn: 'In 2027, say no early and sleep like a baby.',
      caption: 'Convicted of saying yes to everybody. I said I’d come to court too. I didn’t.' },
    { id: 'decent', title: 'Annoyingly Decent Human Being', charge: 'Making the rest of us look bad', face: 'love', v: 'G2 Y3 E-2', tags: 'mutual apologised goodadvice tired',
      accuse: 'You showed up, kept secrets and said sorry. Do you know how that makes us look?',
      notes: [['humble', 'And you did the kind thing without telling anybody. Disgusting.'], ['apologised', 'You even said sorry. With your own mouth.']],
      redeem: 'You are the person people mention when they say “not everybody is bad”.',
      warn: 'In 2027, ask for something. You have a lot of credit in the bank.',
      caption: 'The audit found me “annoyingly decent”. Screenshot this before I change.' },
    { id: 'aware', title: 'The Self-Aware Menace', charge: 'Knowing better, doing it anyway', face: 'laugh', v: 'E-3 F1 D1', tags: 'claim_problem honest plea_guilty',
      accuse: 'You always knew it was a bad idea. You even said so, on your way to do it.',
      notes: [['claim_problem', 'You opened this case by reporting yourself.'], ['honest', 'You kept telling us the truth. We were not ready.']],
      redeem: 'Your honesty is rare. You never blamed a village person.',
      warn: 'In 2027, use the knowledge BEFORE the decision. That is where it works.',
      caption: 'Verdict: self-aware menace. I know what I did. I’d also like to announce what I’m about to do.' },
    { id: 'vault', title: 'The Vault With Trust Issues', charge: 'Carrying everybody’s secrets alone', face: 'side', v: 'Y2 A2', tags: 'vault scared unpaid lurker',
      accuse: 'You know everything about everyone, and nobody knows you have not slept properly since June.',
      notes: [['vault', 'They gave you a secret, and it entered the ground.'], ['drafts', 'Your own matter is in the notes app, unsent.']],
      redeem: 'People are safer because you exist, and they do not even know it.',
      warn: 'In 2027, tell one person one true thing about yourself. The sky will hold.',
      caption: 'Convicted of carrying everybody’s secrets. I could end this whole timeline. I won’t. Relax.' },
    { id: 'lateloyal', title: 'Late, But Loyal', charge: 'Good heart, terrible timing', face: 'cry', v: 'Y3 F2', tags: 'liedway defended goodadvice lateapology',
      accuse: 'You will take a bullet for your friends. The bullet will have to wait 45 minutes.',
      notes: [['defended', 'You will carry a friend’s matter on your head, slowly.'], ['liedway', 'You said “on my way” from inside the house, with love.']],
      redeem: 'You always come. Eventually. With food.',
      warn: 'In 2027, leave the house at the time you say you are already on the road.',
      caption: 'Verdict: late, but loyal. I will be there for you. Start without me.' },
    { id: 'quiet', title: 'Quietly Getting Away With It', charge: 'Low-profile misconduct', face: 'side', v: 'D-2 A2 E1', tags: 'peaceful notlistening swept nocomment searches',
      accuse: 'You made no noise in 2026. That is how you managed to do so much.',
      notes: [['lurker', 'You saw everything. You liked nothing.'], ['searches', 'Only your search history knows the full story.']],
      redeem: 'You brought calm into rooms full of shouting people.',
      warn: 'In 2027, say what is on your mind. We know there is something.',
      caption: 'The court says I’ve been “quietly getting away with it”. No comment.' },
  ];

  // --- SHARE INVITATIONS on the result screen (one is chosen per case). --------------
  const summons = [
    ['Summon three witnesses.', 'Let’s see whose 2026 file is worse.'],
    ['You should not go down alone.', 'Name your accomplices. The court has chairs.'],
    ['Your friends are laughing. Free.', 'Open their files too.'],
    ['The court suspects your best friend.', 'Send them this summons and watch their face.'],
    ['Somebody in your group chat is worse.', 'Help us find them.'],
  ];

  // --- WHAT TO PLAY NEXT. A rule fires on tags from the player's own answers, and the
  // answer is quoted beside the suggestion, so the reason is always visible. -----------
  const next = [
    { game: 'survive:payday', name: 'Survive Naija 2.0: 7 Days to Payday', when: 'broke managing nocheck loanapp mummy garri truebroke', why: 'Try making a salary last seven days. The money is fake, so the pain is free.' },
    { game: 'survive:hustle', name: 'Survive Naija 2.0: 7 Days of Hustle', when: 'hustle treasurer owes invoice', why: 'You understand business and people who don’t pay. Run a stall for a week.' },
    { game: 'survive:campus', name: 'Survive Naija 2.0: Campus Survival', when: 'gatecrash mumlist mumwitness flopped', why: 'Free food, family pressure and big plans. That is campus life. Go back.' },
    { game: 'sim', name: 'Survive Naija (Classic)', when: 'w_survived tired w_no careful', why: 'You already survived 2026. Four quick rounds should be easy.' },
    { game: 'atl:billionaire', name: 'Assume Their Life: Billionaire', when: 'splurge selfspend fakebudget', why: 'You spend like this already. Try it with money.' },
    { game: 'atl:ceo', name: 'Assume Their Life: CEO', when: 'hotmic adviser monday robotsorry stoleapology neverwrong', why: 'You have meeting energy. Come and run the company.' },
    { game: 'atl:founder', name: 'Assume Their Life: Founder', when: 'w_money w_done w_brave budget kept', why: 'This is founder behaviour. Try building something in Lagos.' },
    { game: 'atl:political', name: 'Assume Their Life: Politician', when: 'liedway lied twoface', why: 'You said it with full confidence and it was not true. Politics is calling.' },
    { game: 'atl:afrobeats', name: 'Assume Their Life: Afrobeats Star', when: 'trend speech noshame begging onlinefight drafts', why: 'The drama is already there. All you need is a hit song.' },
    { game: 'create', name: 'Predict My Wahala', when: 'defended vault mutual humble gossip twoface leaked betrayed notlistening', why: 'Find out how well your friends really know you.' },
    { game: 'create-custom', name: 'Create Your Own Wahala', when: 'beef petty documents subtweet hottake burner judge', why: 'You have questions for certain people. Write them yourself.' },
  ];

  // --- OPTIONAL BONUS: the appeal. Three extra questions, then a 2027 sentence.
  // The verdict, score and card never change, and nothing is locked behind it. ---------
  const appeal = {
    count: 3,
    orders: {
      G: 'Buy lunch for one person and tell nobody.', D: 'See one argument online and keep walking.',
      M: 'Open your account balance every Friday. With both eyes.', F: 'Say a time. Arrive at that time. Repeat.',
      L: 'Before you text them, text a friend. The friend will say no.', Y: 'Keep one full secret. Not even “I know something but I can’t say”.',
      A: 'Reply one old message every Sunday. Begin with “I am alive”.', E: 'Say “you’re right” to one person every month. Out loud.',
    },
    outcomes: {
      lighter: { title: 'Sentence reduced', line: 'You behaved better on appeal. The judge is confused, but fair.', until: 'until 14 February 2027' },
      same: { title: 'Appeal noted', line: 'You said a lot. The court has decided to change nothing.', until: 'until the end of June 2027' },
      heavier: { title: 'Appeal dismissed', line: 'You came back with more evidence against yourself. Who advised you?', until: 'until next Detty December' },
    },
  };

  return { id: 'audit-2026', year: 2026, title: '2026 Character Audit',
    tagline: 'Your year. Your receipts. Your wahala.', hashtag: '#2026CharacterAudit',
    traits, themes, plan, questions, followups, wildcards, plea, contradictions, archetypes, summons, next, appeal,
    bias: { ghost: -0.076, atm: -0.21, aproko: -0.107, minister: 0.038, san: 0.034, intern: 0.008, recycler: 0.052, onmyway: -0.039, saint: -0.243, warlord: 0.219, pr: 0.069, stingy: -0.257, agent: 0.089, rideordie: 0.063, therapist: 0.26, monday: 0.122, loan: 0.144, accountant: -0.138, softlife: 0.12, petty: 0.141, redflag: 0.126, main: 0.068, arsonist: 0.226, delulu: 0.122, yesyes: 0.069, decent: -0.07, aware: -0.174, vault: 0.119, lateloyal: 0.028, quiet: 0.048 } };
});
