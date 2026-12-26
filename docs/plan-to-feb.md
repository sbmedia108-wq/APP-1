# Ask Mavis: the plan from today (Sat 26 December) to Mon 1 February

Written 26 December 2026. This sits on top of `docs/schedule.md`, which has the week-by-week app and Google Play jobs. This adds the look, the colours, pricing, the full marketing plan and the videos, and starts with what to do for the rest of today.

**Launch target: Thursday 28 January**, if the Google Play closed test starts by Monday 4 January (12+ testers for 14 days, then about a week for Google's review). Every plan below works back from that.

---

## 1. Rest of today

Times are rough. "Claude" jobs run while you do yours.

| When | Job | Who | What you get |
|---|---|---|---|
| Done | Build 8 (persona fixes) built and sent | Claude | The APK |
| ~14:30 | **Test build 8 for 15 minutes** with the checklist in section 2 | You | A list of anything odd |
| ~14:30 | **One colour palette everywhere:** apply it to the app and the website (the social graphics already use it) | Claude | Matching app, site and posts |
| ~14:30 | **Testers wanted:** the message to send 20 people, a Facebook post and a short form text | Claude | Ready to send tonight |
| ~15:00 | **Video 1, "Mavis in 30 seconds":** a real screen recording of the app, Maeve's voice, big captions, 9:16 | Claude | MP4 for TikTok, Reels and Facebook |
| ~15:30 | **Play Store listing:** name, short and full description, 6 screenshots in the new colours | Claude | Ready for when the Play account is open |
| ~16:30 | **Your review, 30 minutes:** the palette, pricing (section 4), video 1, tester message | You | Decisions |
| Evening | **Send the tester message to 20 people** with Android phones. Open the Google Play developer account (about £20) if you can | You | The thing everything waits on |
| Evening | Build 9 with the new colours and anything from your test | Claude | Next APK |

The two jobs that matter most today are yours: **the Google Play account and the 20 testers.** Nothing can launch without them.

---

## 2. Testing

### Your 15-minute test of build 8 (today)
Do each as if you were the person in brackets. Note anything that confuses, takes too long, or sounds wrong.
1. (Impatient) Type "telly broke". Pick an answer. Tap the green button as fast as you can.
2. (Forgetful) Start "how do I video call on WhatsApp", get to step 3, close the app fully, open it again. Is "Carry on" there?
3. (Shaky hands) In a guide, tap "Start over". Does it ask before leaving? Tap "No, carry on".
4. Press the phone's Back button in the middle of a guide. It should go back one step.
5. Leave a step alone for 2 minutes. Mavis should say "Take your time…" once.
6. Turn on aeroplane mode and do any guide. It should still be Mavis's voice.
7. Say (with the microphone) three things in your own words that someone you know would say.
8. Settings › Biggest text. Can you still see the green button without scrolling?

### Closed test (4 to 18 January, required by Google)
- **20 testers** with Android phones (12 must stay in for 14 days). Aim for at least 8 aged 70+, plus some adult children who'll install it for a parent.
- Ask them for three things only: use it once a week, say one thing that confused them, and say the words they used when it didn't understand.
- **Watch 3 older people use it** in person without helping (week of 11 January). This finds more than any amount of my testing.
- Every phrase testers use that goes wrong gets added to `app/src/peoplesWords.ts` and the test (`scripts/test-personas.ts`).

### Automatic checks (every build)
Matching (187 phrases), people's phrases (258), guides (156), rewards (47 badges): all pass today. Add the back-end tests in week 2.

---

## 3. App development and the way it looks

### Development (from `docs/schedule.md`, unchanged)
- Week 1 (28 Dec): Play Store build, privacy page, store listing.
- Weeks 2–3: back end made safe and put online privately (rate limits, spending stop, no storing what people type).
- Week 4: decide on Fri 22 January whether the back end is in the launch version. If in doubt, leave it out: the app works fully without it.
- After launch: Plus subscriptions (section 4).

### The look: what to change before launch
1. **One palette everywhere** (section 5). Today.
2. **A calmer home screen.** It now has the microphone plus seven other buttons (brain teaser, scam check, photo help, browse, badges, practice, carry on). For someone with dementia that's too many. Proposal: the microphone and "Is this a scam?" stay big at the top; everything else moves under one "More things Mavis can do" button. Add a setting, "Simple home screen", that's on by default. Week 1, Claude, for you to approve with a screenshot first.
3. **Bigger green "Done" button** at the Biggest text size, checked on a small phone. Week 1.
4. **App icon and store screenshots** in the new colours: Mavis's friendly face on Ink blue, readable at thumbnail size. Week 1.
5. **No new features before launch** beyond these. Everything else goes on the after-launch list.

---

## 4. Pricing

### Recommendation
| | **Free, always** | **Ask Mavis Plus** (after launch, from about mid-February) |
|---|---|---|
| All 156 built-in guides, read in Mavis's voice | ✓ | ✓ |
| Scam check, "I think I've been scammed" help, 999/111 help | ✓ **never paid** | ✓ |
| Brain teaser, badges, practice ordering | ✓ | ✓ |
| Ask about anything not in the guides (live answers) | 3 a month | Unlimited (fair use) |
| Photo help: take a picture of the screen and Mavis explains it | 1 a month | Unlimited |
| Family: a son or daughter gets a weekly note of what Mum got stuck on, and can send her a guide | – | ✓ |
| **Price** | £0 | **£3.99 a month or £29.99 a year**; a **£29.99 "gift a year"** for families |

### Why
- **The people who pay are often the adult children**, not the older person. "Gift a year of Mavis" is easy to buy for a parent, birthday or Mother's Day (UK Mother's Day is 14 March 2027: a natural first push for Plus).
- **Safety is free, always.** Charging to check a scam would be wrong and would hurt trust.
- **The free version must be good on its own**, so people recommend it. Built-in guides cost nothing to run, so they can be free.
- £3.99 a month is under the price of one coffee a week, and £29.99 a year is roughly 7 months' price for 12.
- Google keeps 15% of subscriptions. Live answers cost real money (Claude plus Fish Audio for the voice). **Measure the real cost per answer in week 3** before fixing the price. If it's much more than about 2p an answer, lower the free allowance rather than raising the price.

### For launch
**Launch completely free**, with no adverts and no payments (payments aren't built). Say "free to download, Plus coming later" so nobody feels tricked later. Ask testers in week 3: "Would you, or your family, pay £3.99 a month for unlimited questions and photo help?"

---

## 5. Colour palette

![Ask Mavis colours](img/palette.png)

One set for the app, the website, the social graphics, the videos and the store. All text colours pass the accessibility standard for small text on the cream background (4.5 to 1 or better; most far better).

| Name | Hex | Use | Contrast on Cream |
|---|---|---|---|
| **Ink** | `#102A56` | Headings, body text, logo background | 13.4 : 1 |
| **Mavis Blue** | `#1F5FBF` | Main buttons, links, the microphone | 5.8 : 1 (white text on it 6.1) |
| **Go Green** | `#0B7A3E` | "Done", "It's working", success | 5.1 : 1 (white text on it 5.4) |
| **Alert Red** | `#C8102E` | Scams, warnings, 999 | 5.6 : 1 (white text on it 5.9) |
| **Sunshine** | `#FFC72C` | Highlights, badges, stickers. **Never for text**; always with Ink text on top (9.1 : 1) | – |
| **Cream** | `#FFF8EC` | Background everywhere | – |
| **White** | `#FFFFFF` | Cards | – |
| **Mist** | `#EAF2FF` | "What you should see" hint boxes | – |
| **Slate** | `#4A5A78` | Small grey notes | 6.6 : 1 |

What changes: the app swaps its near-black text for Ink, its two greens and reds become Go Green and Alert Red, and its background moves to Cream. The website moves from white to Cream. The social graphics already match.

Type: **Atkinson Hyperlegible** (made by the Braille Institute for low vision), used on the website now; use it in videos and graphics too.

---

## 6. How to market it

### Who it's for (three audiences)
1. **Older people themselves** (70+), mostly on Facebook, and reached through people they trust: libraries, U3A, church and community newsletters, GP surgeries, Age UK local branches, pharmacies.
2. **Their adult children** (35–60), who are the family's unpaid tech support. They're on Facebook, TikTok and LinkedIn. Message: *"Stop being Mum's tech support. Mavis is patient at 3am."* They install it for their parents and pay for Plus.
3. **Organisations** (libraries, carers' groups, housing associations, digital inclusion charities), reached through LinkedIn and email, who can recommend it to hundreds of people at once.

### What we say
- **Main line:** "Tech help that never makes you feel daft."
- **Proof points:** speaks in a warm voice, works without internet, step by step, one thing at a time, spots scams, free.
- **Don'ts:** never "for seniors" or "the elderly" (people don't see themselves that way), never scare people about scams for clicks, never quote a tester without their yes, no launch date until Google approves.
- **One honest problem: it's Android only at launch.** Many older people in the UK use iPhones. Say "Android now, iPhone later this year" everywhere, and collect iPhone users' emails on the waitlist so they aren't lost.

### Goals by 1 February (best guesses to measure against)
| | Target |
|---|---|
| Testers signed up by 3 January | 20 (12 must last 14 days) |
| Waitlist sign-ups by launch | 300 |
| Installs in launch week | 150 |
| Play Store rating | 4.5+ from at least 15 reviews |
| Organisations that agree to mention it | 5 |
| Facebook page followers | +250 |

---

## 7. The full marketing plan, now to 1 February

Posting rhythm stays as in `docs/schedule.md`: six a week (three Facebook, two LinkedIn, one TikTok), plus the same TikToks as Facebook and Instagram Reels at no extra work. Weekly post topics are in that file. This adds the bigger moves around them.

### Phase 1, 26 December to 3 January: testers and warm-up
- **Today / tomorrow:** tester message to 20 people. Facebook and LinkedIn "Testers wanted" post (Wed 30 Dec is already planned; post a short one today as well).
- Waitlist page live with the real form (website still needs its form link and privacy details).
- Video 1 "Mavis in 30 seconds" goes up on TikTok, Reels and Facebook (Thu 31 Dec, in place of nothing: an extra).
- New Year post: "One tech thing to learn in 2027", with Mavis as the answer.

### Phase 2, 4 to 17 January: testing, and January scam season
- **January is peak scam season**: fake January-sale sites, and fake HMRC tax refund texts ahead of the **31 January self-assessment deadline**. Scam Watch posts lean into this (the posts are mostly ready).
- Behind-the-build LinkedIn posts: what testers got stuck on, real (permitted) phrases.
- **Partner outreach starts Mon 11 January:** email 30 local organisations (libraries, U3A groups, Age UK branches, carers' centres, housing associations, social prescribers at GP surgeries). Claude drafts the email and a one-page PDF; you send. Offer a free 20-minute "ask Mavis" session at their group after launch.
- Printed flyer and poster (big text, a QR code, "Android now, iPhone later"), for libraries and surgeries. Claude designs; print about 200 at a local printer or online (about £30).
- Videos 2 and 3 (section 8).

### Phase 3, 18 to 27 January: launch build-up
- **Mon 18 January: apply to Google** for the live release.
- **Press:** a short press release to the local paper, local BBC radio and community magazines ("Local founder builds patient tech helper for older people, voiced by Mavis"). Claude writes it; you send it 21 January with an embargo until launch day.
- Waitlist email: "Nearly here", with the launch video.
- Launch video made and approved (video 5).
- Line up 10 friendly people (testers, family) ready to leave an honest review on launch day.

### Phase 4, 28 January to 1 February: launch
- **Launch day** (move to fit Google's approval): "We're live" on every channel, waitlist email, launch video, message the organisations, the press embargo lifts.
- **Optional paid push, about £100:** Facebook and Instagram ads for 5 days, two versions: (a) adult children 35–60 in the UK, "Stop being Mum's tech support"; (b) people 65+, "Tech help that never makes you feel daft". Keep whichever gets cheaper installs. Only if the app is live and stable.
- Reply to every comment and review the same day.
- **Fri 29 / Sat 30 January:** HMRC scam warning post ahead of the 31 January deadline, the most timely post of the month.
- Mon 1 February: "First week, honest numbers" on LinkedIn.

### Your time each week
About 2 to 3 hours: approve next week's posts on Thursday (1 hour), reply to comments (15 minutes a day), and send outreach or press emails Claude drafts.

---

## 8. Marketing videos

All made the same way: 9:16 for TikTok, Reels and Facebook; 20 to 40 seconds; **Maeve's voice** (Fish Audio); real screens recorded from the app; big captions in Atkinson Hyperlegible, Ink on Cream or white on Ink; Sunshine for the one word that matters. No stock footage of "old people looking confused". The ending is always the same card: the Ask Mavis logo, "Free on Android", and the web address.

| # | Video | For | Idea | When | Status |
|---|---|---|---|---|---|
| 0 | "The telly's gone blue" | Older people | Mavis talks someone through the Source button | Thu 31 Dec | Ready; check the Fish Audio licence covers social media |
| 1 | **Mavis in 30 seconds** | Everyone | Someone says "the telly's gone blue", Mavis answers, one step at a time, "Did that fix it?" 👍 | Today; post Thu 31 Dec | To make today |
| 2 | **"Hi Mum, new number"** | Adult children and parents | The scam text on screen, Mavis's scam check spots the signs, "Ring their old number." | Tue 12 Jan | To make |
| 3 | **Stop being Mum's tech support** | Adult children | Phone buzzing at 9pm: "How do I…" texts from Mum. Install Mavis for her. Phone stays quiet | Thu 14 Jan | To make |
| 4 | **Fake tax refund** | Everyone | HMRC refund text, what to do (forward to 7726), ahead of 31 Jan | Thu 21 Jan | To make |
| 5 | **Launch video** | Everyone | 40 seconds: four real problems fixed in Mavis's voice, then "Ask Mavis is here. Free on Android." | Launch day | To make by 25 Jan |
| 6 | **A tester's words** | Everyone | A real tester phrase ("the doofer's stopped working"), acted out, with permission | Week of 18 Jan | Needs a tester's yes |

Cost: each video uses about 1,000 to 2,000 Fish Audio credits for the voice. You have 91,055 left until 31 December, when they renew, so all of these are affordable this month.

---

## 9. Decisions only you can make

1. **Pricing:** happy with free at launch, then Plus at £3.99 a month / £29.99 a year / £29.99 gift, safety always free?
2. **Simple home screen** on by default?
3. **Paid ads:** about £100 in launch week, yes or no?
4. **Press:** happy for your name and town to be in the press release?
5. **Fish Audio licence:** check the Plus plan allows Maeve's voice in a commercial app and on social media.
