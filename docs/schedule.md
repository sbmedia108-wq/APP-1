# Ask Mavis schedule: 28 December 2026 to 7 February 2027

Written 24 December 2026. Target launch: **Thursday 28 January 2027**. Fallback: the week of 1 February.

## Where things stand

- **App:** works. 156 guides, 47 badges, and all the matching, guide and reward tests pass. Eight test builds have been made for Android. No Play Store build has been made or sent to Google.
- **Back end:** written, not switched on. It makes guides for problems the built-in ones don't cover, reads photos and gives fuller scam checks. It isn't online, and has no rate limit, no lock on who can use it and no tests.
- **Payments:** not built. Launch free and add Plus later.
- **Website:** waitlist page written. It still needs the real form link, email address and the gaps in the privacy page filled in.

## The date that decides everything

A personal Google Play account made after 13 November 2023 must run a closed test with at least 12 people opted in for 14 days in a row before it can ask to go live. Then Google reviews it.

| Testing starts | Earliest you can apply | Likely launch, allowing about a week for Google |
|---|---|---|
| Mon 4 January | Mon 18 January | About 25 to 28 January |
| Mon 11 January | Mon 25 January | About 1 to 4 February |
| Mon 18 January | Mon 1 February | About 8 to 11 February |

Sign up 20 testers, so losing a few doesn't take you below 12. **The app can launch without the back end**, so back-end delays never move the launch.

## App and back end, week by week

"You" means only Sam can do it (accounts, money, legal details). "Claude" means ask in a session.

### Week 1: 28 December to 3 January. Ready to test
| Job | Who |
|---|---|
| Open the Google Play developer account (about £20) and finish the identity check | You |
| Pay the ICO fee and check the name "Ask Mavis" is free to use (UK trade marks, Google Play) | You |
| Sign up 20 testers with Android phones, and collect their Google email addresses | You |
| Fix "the internet's stopped", which finds the wrong guide. Add 50 more everyday phrases to the tests | Claude |
| Finish the privacy page for the app and website, ready for your details | Claude |
| Make the first Play Store build and write the store listing | Claude |

### Week 2: 4 to 10 January. Testing starts, back end made safe
| Job | Who |
|---|---|
| **Mon 4: start the closed test** | You, with Claude's build |
| Get a Claude API key with a £20 monthly limit, and choose a host in the UK or EU | You |
| Mavis's voice is recorded into the app (done 26 Dec, Fish Audio Plus plan). Check the Plus plan's licence covers using Maeve's voice in an app and on social media. For live answers from the server, add Fish Audio API credit with a monthly limit | You |
| Back end 1: limit how often one phone can ask, set a daily spending stop, cut off slow requests | Claude |
| Back end 2: only accept requests from the app, and never store what people typed or their photos | Claude |
| Back end 3: automatic tests, including rude, empty, huge and nonsense requests | Claude |

### Week 3: 11 to 17 January. Back end online, privately
| Job | Who |
|---|---|
| Back end 4: put it online, with an alert if it goes down or costs jump | Claude, with your host account |
| Mavis's voice for live answers: set `FISH_API_KEY` on the server, keep `.voice-cache` on lasting storage, and put the server's https address into the app build (`EXPO_PUBLIC_API_URL` as an EAS environment variable). The built-in help already speaks without this | Claude, with your host account |
| Privacy: the built-in help is read from recordings on the phone, so nothing is sent anywhere. Once the server is on, say in the privacy notice and the Play Store data safety form that the words of live answers are sent to Fish Audio to make her voice (no names, numbers or photos) | Claude drafts, you approve |
| Back end 5: in the app, use the built-in guide first and only ask the server when there isn't a clear match. At the moment, with the server on, every question goes to it | Claude |
| Back end 6: compare the cheaper and stronger Claude models on real questions, then pick one (about £1) | Claude; you decide |
| Fix what testers find. Watch 3 older people use it and don't help them | You, then Claude |

### Week 4: 18 to 24 January. Apply to go live
| Job | Who |
|---|---|
| **Mon 18: apply for the live release**, if 12 or more testers stayed in for all 14 days | You |
| Try the server version with testers: photos, scam checks, Mavis's voice versus the phone's, no signal, slow Wi-Fi | Both |
| **Decide on Fri 22:** back end in the launch version, or in the first update? If there's any doubt, leave it for the update | You |

### Week 5: 25 to 31 January. Launch
| Job | Who |
|---|---|
| **Thu 28: launch**, once Google has approved it | You |
| Check crashes, reviews and server costs every day | Both |

### Week 6: 1 to 7 February. After launch
| Job | Who |
|---|---|
| First update: fixes, and the back end if it was held back | Claude |
| Plan Plus subscriptions: what stays free (scam checks and safety always), and what's paid | You decide |

## Content, week by week

Six pieces a week: three Facebook, two LinkedIn, one TikTok. That's less than December, so there's time for the app.

| Day | What | Where | Time |
|---|---|---|---|
| Mon | Monday Fix | Facebook | 11:00 |
| Tue | Scam Watch | Facebook | 11:00 |
| Wed | Behind the build | LinkedIn | 08:00 |
| Thu | TikTok video | TikTok | 18:30 |
| Fri | Feel-good Friday | Facebook | 18:30 |
| Fri | Founder post | LinkedIn | 08:00 |

"Ready" means the graphic or video is finished. Option numbers are from `demo/social/month-1/options-sheet.png`.

| Week | Mon, Facebook | Tue, Facebook | Wed, LinkedIn | Thu, TikTok | Fri, Facebook | Fri, LinkedIn |
|---|---|---|---|---|---|---|
| 28 Dec | New phone: move your photos | Read the address twice (option 1, ready) | **Testers wanted: 20 people with Android phones** | "The telly's gone blue" (ready; check the Fish Audio licence covers it) | New Year: one tech thing to learn | What I'm building in January |
| 4 Jan | Your first online shop (option 2, ready) | January sale too good to be true (option 7, ready) | Testing starts: what I'm asking testers to do | "Add to basket" doesn't buy it | Brain teaser | Why a free app needs a spending limit |
| 11 Jan | Never shopped online? Just ask (option 8, ready) | Bank transfer? Don't pay (option 4, ready) | What testers got stuck on | Spot the scam text | Who taught you? (option 6, ready; change the mince pie line) | Why the scam check never says "safe" on the server either |
| 18 Jan | Free website checker (option 9, ready) | Fake tax refund text | Built-in guides first, AI second | A tester's phrase, acted out (with permission) | Brain teaser | Partners wanted: libraries, carers' groups |
| 25 Jan | What Ask Mavis does | "Hi Mum" text | **We're live** (launch day, move to fit) | **Launch video** | **We're live** | What launch week was like |
| 1 Feb | Most asked question so far | Scam Watch, from what's going round | First week, honest numbers | Answer a comment | Which badge did you get? | What's next |

Rules for launch posts: don't give a date until Google has approved the app, and only quote testers who've said yes.

Your sessions: make next week's posts on Thursday, about an hour to check and approve them. Reply to comments for 15 minutes a day.

## Do these first

1. Open the Google Play account. Everything else waits on it.
2. Message 20 people with Android phones.
3. Fish Audio is now on the Plus plan: check its licence covers Maeve's voice on the TikTok and in the app.
