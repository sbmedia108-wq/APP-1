"""Builds calendar.md (the posting table) and captions.md (plain captions to copy) from one list.
Run: python3 build_calendar.py"""

GTF = "https://www.goodthingsfoundation.org/discover/our-news/our-news-2026/digital-nation-2026-data-launch"

# (date, weekday, platform, time, theme, image, caption, hashtags, source)
P = []
def post(date, day, platform, time, theme, image, caption, tags="", source=""):
    P.append((date, day, platform, time, theme, image, caption.strip(), tags, source))

# ---------------- Week 1 ----------------
post("2026-11-23", "Mon", "LinkedIn", "08:00", "Behind the build: big writing", "2026-11-23-monday-fix-text-size.png", """
Most apps are designed by people with good eyesight, holding the phone a foot from their face.

When I started building Ask Mavis I set one rule. If someone can't read it without their glasses, it isn't finished.

So the writing comes in three sizes: Big, Bigger and Biggest. The font is Atkinson Hyperlegible, which the Braille Institute designed for readers with low vision. Every step is read out loud as well.

It isn't a clever feature. It's just the bit most apps skip.

Ask Mavis is a free Android app for people who find tech hard. Coming soon.""",
     "#Accessibility #InclusiveDesign #DigitalInclusion #AgeingWell")
post("2026-11-23", "Mon", "Facebook", "11:00", "Monday Fix: text size", "2026-11-23-monday-fix-text-size.png", """
Squinting at your phone? You don't have to.

Open Settings, then Display, then Font size, and slide it to the right. (On some phones it's called "Display size and text".)

Ask Mavis lets you pick Big, Bigger or Biggest, and reads every step out loud as well.

Know someone who holds their phone at arm's length? Share this with them.""")
post("2026-11-24", "Tue", "Facebook", "11:00", "Scam Watch: fake bank alert", "2026-11-24-scam-watch-bank-alert.png", """
Scam Watch: the fake bank alert.

It looks urgent. A big payment you didn't make, and a number to ring "now".

Four things give it away:
1. It's from an ordinary mobile number.
2. A scary amount, to make you panic.
3. "Now". Your real bank gives you time.
4. The number to ring is theirs, not your bank's.

Don't ring the number in the text. Ring 159 instead, which puts you through to your own bank safely (it works for most of the big UK banks), or use the number on the back of your card.

Please share this. Someone you know will get one of these.""", "#ScamAware")
post("2026-11-25", "Wed", "LinkedIn", "08:00", "Behind the build: why Ask Mavis exists", "2026-11-25-feature-156-guides.png", """
My nan has rung me for years about Netflix and the ordering screens. Every time, the fix took thirty seconds. The hard part was knowing which button, in which order, without someone stood next to her.

That's the gap Ask Mavis is built for. You press one big button and say what's wrong in your own words. It works out what you mean and walks you through the fix one big step at a time, read out loud.

There are 156 guides so far, across 13 areas, from the telly to the GP to car park machines.

I'm building it for my generation, to help the older generation. If you're the one who gets those calls, what are they usually about?""",
     "#BehindTheBuild #DigitalInclusion #Founder #AgeingPopulation")
post("2026-11-25", "Wed", "Facebook", "11:00", "Feature: pay for parking by phone", "2026-11-25-feature-pay-parking-by-phone.png", """
Car park only takes an app? You can often just ring instead.

Look on the parking sign for two things: the location code, and a phone number to pay by calling. Ring it, and a voice asks for the code, your number plate and your card. No app needed.

One thing to watch: if there's a QR code sticker stuck on top of the sign, don't scan it. Scammers put fake ones there. Only use the number or app printed on the sign itself.

Know someone who dreads the car park at the hospital or the shops? Share this with them.""")
post("2026-11-25", "Wed", "Facebook", "18:30", "Feature: 156 guides, one big button", "2026-11-25-feature-156-guides.png", """
Ask Mavis has 156 step-by-step guides in 13 areas: the telly, phone basics, calls, WhatsApp, email, photos, Wi-Fi, apps, passwords, scams, banking, the GP, and those ordering screens and car park machines.

But you don't need to find the right one. Press the big button and say what's wrong in your own words. "The telly's gone blue." "I can't find my photos." Mavis finds the guide and talks you through it, one step at a time.

Free on Android, coming soon. What would you ask it first?""")
post("2026-11-26", "Thu", "LinkedIn", "08:00", "Behind the build: the 2am guide", "2026-11-26-night-fix-ring-111.png", """
Ask Mavis covers the GP and the NHS as well as the telly and the Wi-Fi. One of the shortest guides in there is NHS 111.

It's there because of when people get stuck. Not at two in the afternoon with the family round. At two in the morning, feeling rough, and not sure if it's worth bothering anyone.

The answer is short. Ring 111. It's free and it's there all night. Or go to 111.nhs.uk and answer the questions. And for chest pain, signs of a stroke or struggling to breathe, ring 999.

A lot of building this app has been like that. Not clever technology. Just the right sentence, at the moment someone needs it, in words they don't have to decode.

Ask Mavis is a free app for people who find tech hard. Coming to Android in January.""",
     "#DigitalInclusion #NHS #HealthInequalities #AgeingWell")
post("2026-11-26", "Thu", "Facebook", "11:00", "Plain-English word of the week: router", "2026-11-26-word-of-the-week-router.png", """
Plain-English word of the week: router.

Say it "ROO-ter". It's the box that brings the internet into your home and sends out the Wi-Fi. It usually has little lights on the front.

If the internet stops, switch the router off at the wall, wait 30 seconds, and switch it back on. It fixes more than you'd think.

Every Thursday we take one tech word and say it plainly. Handy if English isn't your first language, too. Which word should we do next?""")
post("2026-11-26", "Thu", "Facebook", "18:30", "Practise with Mavis: the cash machine", "2026-11-26-practise-cash-machine.png", """
Cash machine? Take your time.

The machine waits for you, and nobody minds.

Three things worth remembering:
- Cover the keypad with your other hand when you type your PIN.
- Take your card first, then your money.
- If anyone stands too close or offers to help, press Cancel and walk away.

If the machine keeps your card, ring your bank straight away. Their number is on your bank statements.

Share this with someone who gets flustered at the cashpoint.""")
post("2026-11-27", "Fri", "LinkedIn", "08:00", "Behind the build: the daily brain teaser", "2026-11-27-brain-teaser-aeroplane.png", """
A tech help app usually gets opened when something has already gone wrong. You're stressed, the telly's blue, and now you've got to learn an app as well.

So Ask Mavis has a daily brain teaser. Three gentle questions: a tech tip, spot the scam, and a word puzzle. Stars, a day streak, badges.

It sounds like a game, and it is. But the real job is familiarity. If you've opened the app on a calm Tuesday, it isn't a stranger on the bad day.

Today's question is in the picture. Answer below if you like. No googling.""",
     "#ProductDesign #Gamification #DigitalSkills #BehindTheBuild")
post("2026-11-27", "Fri", "Facebook", "18:30", "Feel-good Friday: brain teaser (aeroplane)", "2026-11-27-brain-teaser-aeroplane.png", """
Friday brain teaser ✈️

What does the little aeroplane at the top of a phone mean?
A) You're on a plane
B) Calls and internet are switched off
C) The battery is full

Pop your answer in the comments. We'll share the answer later on.

It's one of the three daily teasers in Ask Mavis: a tech tip, a "spot the scam" and a word puzzle, new every day.""")

# ---------------- Week 2 ----------------
post("2026-11-28", "Sat", "Facebook", "18:30", "Night-time fix: ring 111", "2026-11-26-night-fix-ring-111.png", """
Feeling poorly in the night and not sure what to do? Ring 111.

It's free, any time of day or night, for urgent advice when it isn't an emergency. Or go to 111.nhs.uk on your phone and answer the questions. They'll tell you what to do next, and can book you a call back or an appointment.

Chest pain, signs of a stroke, or can't breathe? Don't wait. Ring 999.

Please share this with someone who lives on their own.""")
post("2026-11-30", "Mon", "LinkedIn", "08:00", "Behind the build: voice first", "2026-11-30-monday-fix-speak-instead-of-typing.png", """
Plenty of people can do far more on their phone than they think. They just can't type it.

Small keys. Stiff fingers. Spelling that's never been their thing. English as a second or third language. Any one of those turns a text message into a test.

That's why the first thing you see in Ask Mavis is a big button that says "Tap and tell me". You say what's wrong. No menus, no typing. You can type if you'd rather, but you don't have to.

For the people this is for, voice isn't a gimmick. It's the front door.""",
     "#VoiceFirst #InclusiveDesign #Accessibility #DigitalInclusion")
post("2026-11-30", "Mon", "Facebook", "11:00", "Monday Fix: talk instead of typing", "2026-11-30-monday-fix-speak-instead-of-typing.png", """
Monday Fix: fiddly little keys? Talk instead.

Open a message, touch the little microphone on the keyboard, and say what you want to write. Your phone types it for you. Say "full stop" or "question mark" for the punctuation.

Lovely for shaky hands, stiff fingers, or anyone who finds spelling a faff.

Tag someone who'd find this handy.""")
post("2026-12-01", "Tue", "LinkedIn", "08:00", "Behind the build: the plainest step first", "2026-11-25-feature-pay-parking-by-phone.png", """
Paying for parking has quietly become a tech test.

More car parks want you to pay by app now. For a lot of people that's where the trip goes wrong: no signal, no account, a card number to type in, and someone waiting for the space.

When I wrote the parking guide for Ask Mavis, the most useful step was the plainest one. Most signs have a phone number. You ring it, give the location code, your number plate and your card, and you're done. No app at all.

So that step comes first, before the app instructions. A small choice about order, but it can be the difference between getting to the appointment and giving up and driving home.

Ask Mavis is a free app for people who find tech hard. Coming to Android in January.""",
     "#DigitalInclusion #UXWriting #InclusiveDesign #AgeingWell")
post("2026-12-01", "Tue", "Facebook", "11:00", "Scam Watch: the \"press 1\" call", "2026-12-01-scam-watch-press-1-call.png", """
Scam Watch: the "press 1" call.

The phone rings and a recorded voice says an expensive order has been placed on your account. Press 1 to stop it.

Don't press anything. Just hang up.

The warning signs:
1. A recorded voice
2. An order you never made
3. "Press 1"
4. Pressure to do it now

If you're worried, check your account the way you normally would, or ring the company on a number you already trust. Pressing 1 only puts you through to the scammers.

Share this with someone who answers every call. We all know one.""", "#ScamAware")
post("2026-12-02", "Wed", "LinkedIn", "08:00", "Behind the build: the helper button", "2026-12-02-feature-call-my-helper.png", """
One design decision I keep coming back to: Ask Mavis shouldn't pretend it can fix everything.

Some problems need a person. A router that's actually broken. A bank that wants to see you. A cracked screen.

So when a guide doesn't work, Mavis says "That's okay. It isn't anything you've done wrong." Then it offers a big button to ring a named helper, and one to text them. The text is already written: what you were stuck on, and a polite ask to ring when they can.

The aim was never to replace the family. It's to make the family's job smaller, and the call shorter.""",
     "#BehindTheBuild #Carers #ProductDesign #DigitalInclusion")
post("2026-12-02", "Wed", "Facebook", "18:30", "Feature: call my helper", "2026-12-02-feature-call-my-helper.png", """
Sometimes a fix needs a person. That's fine.

In Ask Mavis you can add a helper: a son, daughter, friend or carer. If a guide doesn't sort it, there's a big button to ring them, and another to send them a text that says exactly what you're stuck on.

No hunting through contacts. No working out how to explain it.

If you're usually the helper, this one's for you too.""")
post("2026-12-03", "Thu", "LinkedIn", "08:00", "Behind the build: confidence is a step", "2026-11-26-practise-cash-machine.png", """
Some of the guides in Ask Mavis aren't about phones at all.

There's one for the cash machine. Six steps. Card in, cover the keypad, type your PIN, choose the amount, take your card first, then your money.

It might seem like nobody needs telling how a cash machine works. But think of anyone who's had someone stand too close behind them, or felt the queue watching while the screen asks something they didn't expect.

So before the first step, Mavis says one thing out loud: "Take your time. The machine waits for you, and nobody minds."

For a lot of people, confidence is the missing step. It costs nothing to write it down.

Ask Mavis is a free app for people who find tech hard. Coming to Android in January.""",
     "#DigitalInclusion #AgeingWell #InclusiveDesign #FinancialInclusion")
post("2026-12-03", "Thu", "Facebook", "11:00", "Practise with Mavis: ordering screens", "2026-12-03-practise-ordering-at-home.png", """
Practise with Mavis: those big ordering screens in takeaways can be stressful, especially with a queue behind you.

Ask Mavis has a pretend ordering screen you can try at home. A friendly coach tells you what to touch next, nothing is real, and you can get it wrong as many times as you like. Finish your order and you get fireworks. 🎆

Good for anyone who'd like a practice run first, including people with learning disabilities, and anyone who's simply never used one.""")
post("2026-12-04", "Fri", "LinkedIn", "08:00", "Founder: the family tech support", "2026-12-04-feel-good-family-tech-support.png", """
Every family has one. The person who gets the call when the telly goes blue.

It's usually someone my age. We're squeezed between work, kids, and parents who are being asked to do more and more online: the GP, the bank, parking, prescriptions.

None of us mind helping. But we're not always there, and a fix over the phone is hard. "Press the button with the little house." "Which one?"

Ask Mavis is built for exactly that gap. If you're the family tech support, I'd love to know: what's the call you get most?""",
     "#SandwichGeneration #Carers #DigitalInclusion")
post("2026-12-04", "Fri", "LinkedIn", "10:00", "Behind the build: practising the pause", "2026-12-04-brain-teaser-virus-popup.png", """
Every day, Ask Mavis asks three gentle questions. One of them is always "spot the scam".

Today's is in the picture. A pop-up flashes red, says your computer has a virus, and gives you a number to ring.

It's an old trick and it still works, because it's built for the moment you panic. Ring the number and someone offers to "fix" your computer, for a fee, or asks to take control of it.

The daily teaser is my way of practising the pause before that moment comes. A calm morning, a cup of tea, three questions. So when the real one pops up, it looks familiar.

What would you pick? Answer below. No googling.""",
     "#ScamAwareness #FraudPrevention #DigitalInclusion #BehindTheBuild")
post("2026-12-04", "Fri", "Facebook", "11:00", "Friday brain teaser: the virus pop-up", "2026-12-04-brain-teaser-virus-popup.png", """
Friday brain teaser 🧠

This flashes up on your screen. What do you do?
A) Yes, ring them
B) No, it's a scam. Close it
C) Only if it's in red

Pop your answer in the comments. We'll share the answer later on.

It's one of the three daily teasers in Ask Mavis: a tech tip, a "spot the scam" and a word puzzle, new every day.""")
post("2026-12-04", "Fri", "Facebook", "18:30", "Feel-good Friday: tag the tech support", "2026-12-04-feel-good-family-tech-support.png", """
Who's the family tech support in your house?

Tag them below. They've earned a cup of tea and a biscuit.

(And if it's you: Ask Mavis is coming soon, to take a few of those calls off your hands.)""")

# ---------------- Week 3 ----------------
post("2026-12-07", "Mon", "LinkedIn", "08:00", "Behind the build: plain words for the telly", "2026-12-07-monday-fix-tv-clear-voice.png", """
The telly has 18 guides of its own in Ask Mavis. More than email, and more than banking.

It doesn't surprise anyone who's had the call. Modern TVs hide simple things like "make the voices clearer" three menus deep, and every brand calls it something different.

So the guides describe what you'll actually see, in plain words. "Look for Clear voice. Some tellies call it Dialogue or Speech."

Small thing. Saves a lot of Sunday evening phone calls.""",
     "#PlainEnglish #UXWriting #InclusiveDesign")
post("2026-12-07", "Mon", "Facebook", "11:00", "Monday Fix: telly voices too quiet", "2026-12-07-monday-fix-tv-clear-voice.png", """
Monday Fix: can't hear what they're saying on the telly, but the music's loud?

Most newer TVs have a setting for it. Press Menu or the cog on the remote, go to Sound, and look for "Clear voice". Some TVs call it Dialogue, Speech or Voice enhancement. Switch it on.

Put the subtitles on too and you won't miss a word of the Christmas films.

Share with someone who has the volume on 40.""")
post("2026-12-15", "Tue", "LinkedIn", "08:00", "Festive: send your voice", "2026-12-12-festive-voice-message.png", """
Not everyone will be round the same table this Christmas.

For a lot of the people I'm building Ask Mavis for, a text message is hard work. Small keys, spelling, the worry of getting it wrong. But they can talk. That's the whole idea behind the app: say it in your own words.

So one guide I keep coming back to is the plainest. How to send a WhatsApp voice message. Hold the microphone, say your piece, let go.

It isn't clever. But a minute of someone's actual voice on Christmas morning is worth more than most cards.

Ask Mavis is a free app for people who find tech hard. Coming to Android in January.""",
     "#Christmas #DigitalInclusion #Loneliness #AgeingWell")
post("2026-12-08", "Tue", "Facebook", "11:00", "Scam Watch: Christmas parcel email", "2026-12-08-scam-watch-christmas-parcel-email.png", """
Scam Watch: Christmas parcel "on hold".

Lots of us are waiting on deliveries this month, and scammers know it. This email says a parcel is stuck until you pay a small fee.

Look at who sent it. Not the name, the actual email address. Here it's a made-up web address, not the delivery company's.

The other signs: "Dear Customer" instead of your name, a small fee, and a big button to pay.

Delete it. If you're expecting something, track it on the shop's own website or app.

Please share before the Christmas post gets busy.""", "#ScamAware")
post("2026-12-12", "Sat", "Facebook", "11:00", "Festive how-to: send a voice message", "2026-12-12-festive-voice-message.png", """
Can't be there on Christmas Day? Send your voice. 🎄

A voice message on WhatsApp is just you, talking. No typing, no spelling, and they can play it again whenever they like.

Open WhatsApp and touch their name. Press and hold the little microphone at the bottom while you talk. Let go to send it. (Changed your mind? Slide your finger to the left before you let go.)

Share this with someone who'll be far from family this year.""")
post("2026-12-09", "Wed", "LinkedIn", "08:00", "Behind the build: why the scam check never says \"safe\"", "2026-12-09-feature-scam-check.png", """
A design choice I want to explain, because it took a while to get right.

The scam check in Ask Mavis never tells you a message is safe.

You tell it what a text or call said, and it looks for the warning signs: a fee for a parcel, a "safe account", a code, gift cards, a rush. If it finds them, it says so plainly and tells you what to do next. If it doesn't, it says it can't see the usual signs, and that this doesn't mean the message is definitely real.

It would be easy to show a big green tick. People would like it. But a tool that sounds sure of itself is exactly what a good scam is counting on.

Better to teach the pause.""",
     "#FraudPrevention #ScamAwareness #ProductDesign #BehindTheBuild")
post("2026-12-09", "Wed", "Facebook", "18:30", "Feature: scam check", "2026-12-09-feature-scam-check.png", """
Had a text or call you're not sure about? Tell Mavis what it said.

Say it out loud, type it, or paste the message in. Mavis points out the warning signs and tells you what to do next: don't tap the link, ring 159 to reach your own bank safely, and forward scam texts to 7726 for free.

It will never tell you a message is definitely safe, because scams change all the time. But it helps you stop and check before you do anything.""")
post("2026-12-10", "Thu", "Facebook", "11:00", "Plain-English word of the week: one-time code", "2026-12-10-word-of-the-week-one-time-code.png", """
Plain-English word of the week: one-time code.

It's a number your bank or an app texts you to prove it's really you. It only works once, for a few minutes.

The golden rule: never read it out to anyone who rings you. Not even someone who says they're from your bank. Your real bank won't ask you for it.

If you know someone learning English, these words are worth sharing with them.""")
post("2026-12-11", "Fri", "LinkedIn", "08:00", "Behind the build: plain English", "2026-12-11-brain-teaser-unscramble.png", """
The hardest writing in Ask Mavis isn't code. It's the words.

"Router" becomes "the box that brings the internet into your home". "Network key" becomes "the Wi-Fi password". "Authenticate" doesn't appear at all.

Plain English helps everyone, but it matters most for people living with dementia, people with learning disabilities, and people whose first language isn't English. One unexplained word can end the whole attempt.

So every Thursday I share one tech word, said plainly, and every day the app has a little word puzzle like the one in the picture. Answer below if you fancy it.""",
     "#PlainEnglish #Accessibility #InclusiveDesign #Dementia")
post("2026-12-11", "Fri", "Facebook", "18:30", "Feel-good Friday: unscramble", "2026-12-11-brain-teaser-unscramble.png", """
Friday brain teaser: unscramble T B L E T A.

A clue: plenty of people will unwrap one on Christmas Day.

Answer in the comments, and no peeking at anyone else's first!""")

# ---------------- Week 4 ----------------
post("2026-12-14", "Mon", "LinkedIn", "08:00", "The size of it: 8 million (LinkedIn only)", "2026-12-14-linkedin-8-million.png", """
8 million adults in the UK lack basic digital skills, according to Good Things Foundation's Digital Nation 2026.

That number is easy to read past. Up close, it's the person who can't book the GP because the phone line says "go online". The neighbour at a parking machine that only takes an app. Someone's mum, someone's grandad, someone's carer.

Most of them aren't "not interested". They're one patient explanation away.

That's what I'm building Ask Mavis to be: the patient explanation, there at 9pm on a Sunday.

If you work in digital inclusion, at a council, a library or a charity, I'd like to talk.""",
     "#DigitalInclusion #DigitalSkills #Partnerships", GTF)
post("2026-12-14", "Mon", "Facebook", "11:00", "Monday Fix: family in Favourites", "2026-12-14-monday-fix-favourites.png", """
Monday Fix: ring the family with one touch.

Open Contacts, touch someone's name, then touch the little star. Now they're in your Favourites, right at the top when you open the Phone app.

Perfect for Christmas Day calls. Add the people you ring most, and the surgery too.

Share with someone who scrolls past 200 contacts to find their daughter.""")
post("2026-12-15", "Tue", "Facebook", "11:00", "Scam Watch: lookalike name", "2026-12-15-scam-watch-lookalike-netflix.png", """
Scam Watch: "your payment was declined".

With the Christmas films on, scammers send texts pretending to be TV streaming services. This one looks right at a glance. Read the name twice: it's spelt NETFLlX, with a small L where the I should be.

Also watch for "today" to rush you, and a web address that isn't the real one.

Don't tap the link. Open the app yourself. If there really is a problem with your payment, it'll tell you there.

Forward scam texts to 7726. It's free.""", "#ScamAware")
post("2026-12-16", "Wed", "LinkedIn", "08:00", "Behind the build: designing with dementia in mind", "2026-12-16-feature-read-aloud.png", """
When you design for people living with dementia, one idea keeps coming up: reduce what someone has to hold in their head.

So Ask Mavis shows one big step at a time, never a list. Each step is read out loud. There's a button to hear it again, as often as you like, and a slower reading speed. You can go back a step without starting over. And if something doesn't work, it says that's okay and offers to ring someone.

None of this is clever technology. It's patience, written down.

If you work with people living with dementia, or care for someone who is, I'd really value your view on what we've missed.""",
     "#DementiaFriendly #Carers #InclusiveDesign #Accessibility")
post("2026-12-16", "Wed", "Facebook", "18:30", "Feature: read out loud", "2026-12-16-feature-read-aloud.png", """
Every step in Ask Mavis is read out loud, in a calm voice. Hear it again as many times as you like, and there's a slower speed too.

It helps if small writing is hard to read, if English isn't your first language, if you're living with memory loss, or if you'd simply rather listen.

Know someone who'd find it easier to hear than read? Tag them.""")
post("2026-12-17", "Thu", "Facebook", "11:00", "Practise with Mavis: a practice video call", "2026-12-17-practise-video-call.png", """
Practise with Mavis: planning a video call on Christmas Day? Have a practice run this week.

Pick a time, make a cup of tea, and try a WhatsApp video call with one person. Check you can see them, they can see you, and you know which red button ends it.

Then on the day, it's just a call.

Tag the person you'll practise with.""", "#Christmas")
post("2026-12-18", "Fri", "LinkedIn", "08:00", "Behind the build: badges without being patronising", "2026-12-18-feel-good-badges.png", """
I worried about putting badges in an app for older people. It could so easily feel patronising.

What changed my mind was thinking about what learning tech feels like later in life. You mostly get reminded what you can't do. Nobody says "well done" when you finally sort the Wi-Fi yourself.

So Ask Mavis counts the wins. Fix something yourself and it says so. There are 47 badges and 7 levels, and the names are grown-up and a bit cheeky: Telly tamer, Scam spotter, Old friend.

Confidence is half of digital inclusion. The other half is a good guide.""",
     "#Gamification #ProductDesign #AgeingWell #DigitalInclusion")
post("2026-12-18", "Fri", "Facebook", "18:30", "Feel-good Friday: which badge first?", "2026-12-18-feel-good-badges.png", """
Which badge would you earn first?

Ask Mavis has 47 badges and 7 levels, from "Getting started" to "Tech legend". Telly tamer for fixing a TV problem. Snap happy for sorting out your photos. Scam spotter for spotting five scams in the daily teaser.

Tell us in the comments!""")

# ---------------- Week 5 ----------------
post("2026-12-21", "Mon", "LinkedIn", "08:00", "Seasonal: set it up before you wrap it", "2026-12-21-monday-fix-before-you-wrap.png", """
This week a lot of us will hand a parent a new phone. Then on Boxing Day we'll drive home and leave them with it.

So here's the bit to do before the wrapping paper: charge it, join their Wi-Fi, put the family in Favourites, make the writing bigger, and write their Google password down somewhere safe. Twenty minutes now saves a lot of locked-out calls in January.

And in January, Ask Mavis lands on Android. Free, voice first, one step at a time. Made for the phone you're about to wrap.""",
     "#Christmas #DigitalInclusion #Carers")
post("2026-12-21", "Mon", "Facebook", "11:00", "Monday Fix: before you wrap a phone", "2026-12-21-monday-fix-before-you-wrap.png", """
Giving someone a new phone for Christmas? Do the fiddly bits before you wrap it.

- Charge it and switch it on
- Join their home Wi-Fi (take the password with you)
- Put the family in Favourites
- Make the writing bigger
- Write their Google password down somewhere safe

Then Christmas Day is for using it, not setting it up. Share with anyone wrapping a phone this week.""")
post("2026-12-22", "Tue", "Facebook", "11:00", "Scam Watch: gift cards", "2026-12-22-scam-watch-gift-cards.png", """
Scam Watch: if anyone asks you to pay with gift cards, it's a scam. Every time.

They might say they're from your bank, the tax office, the council, a delivery firm or even the police. They ask you to buy gift cards and read out the code on the back, often with a story about keeping it secret.

No real organisation works like that. Stop, hang up, and tell someone you trust.

If it's already happened, contact the gift card company and your bank straight away. It's not your fault.""", "#ScamAware")
post("2026-12-23", "Wed", "LinkedIn", "08:00", "Launch countdown: partners wanted", "2026-12-23-launch-countdown-january.png", """
Quick update before Christmas. Ask Mavis is coming to Android in January.

Where it's got to: 156 step-by-step guides in 13 areas. Voice first. Every step read out loud. A scam check, a "call my helper" button, a practice ordering screen and a daily brain teaser. Free to download.

What I'm looking for in the new year is partners who reach the people this is for. Libraries, councils, housing associations, carers' groups, and charities working with older people, people with learning disabilities and people learning English. And anyone who funds this kind of work.

If that's you, my messages are open. Merry Christmas when it comes.""",
     "#DigitalInclusion #SocialImpact #Partnerships #Startup")
post("2026-12-23", "Wed", "Facebook", "18:30", "Launch countdown: coming in January", "2026-12-23-launch-countdown-january.png", """
Ask Mavis is coming to Android in January.

It's a free app for anyone who finds tech hard. Press one big button and say what's wrong, in your own words. Mavis talks you through the fix one big step at a time, read out loud, in big writing.

Follow this page to be the first to know when it's ready. And if you know someone who'd use it, share this with them, or with their family.""")
post("2026-12-24", "Thu", "Facebook", "11:00", "Plain-English word of the week: network key", "2026-12-24-word-of-the-week-network-key.png", """
Plain-English word of the week: network key.

It's just the Wi-Fi password. On most routers it's printed on a sticker on the back or the bottom, sometimes called the "Wi-Fi key" or "WPA key".

Visitors tomorrow? Take a photo of the sticker on your phone and you'll always have it to hand.

Happy Christmas Eve.""")
post("2026-12-25", "Fri", "LinkedIn", "09:00", "Christmas Day", "2026-12-25-christmas-day.png", """
Merry Christmas.

If you're spending today as the family's tech support, I see you. I'll be doing the same.

Ask Mavis arrives in January. Thank you for following along this year. Enjoy the day.""",
     "#MerryChristmas #AskMavis #DigitalInclusion")
post("2026-12-25", "Fri", "Facebook", "10:00", "Christmas Day", "2026-12-25-christmas-day.png", """
Merry Christmas from Ask Mavis.

To everyone fixing the telly, setting up a new phone or sorting out a video call today: thank you. You're the reason we're building this.

See you in January.""")
post("2026-12-26", "Sat", "Facebook", "11:00", "Boxing Day: new phone or tablet", "2026-12-26-boxing-day-new-device.png", """
Got a new phone or tablet for Christmas? Start with these three:

1. Charge it right up.
2. Join your home Wi-Fi. The password is usually on a sticker on the back of the router.
3. Make the writing bigger: Settings, then Display, then Font size.

Take it slowly. There's no rush, and most things can be changed later.

Ask Mavis arrives on Android in January, ready for the trickier bits.""")

ONS2020 = "https://www.ons.gov.uk/peoplepopulationandcommunity/householdcharacteristics/homeinternetandsocialmediausage/bulletins/internetaccesshouseholdsandindividuals/2020"
post("2026-12-08", "Tue", "LinkedIn", "08:00", "Behind the build: add to basket", "2026-12-08-add-to-basket.png", """
If you've never shopped online, here's a worry that can stop you before you start: "What if I press the wrong button and it buys it?"

So here's a small thing worth saying out loud. "Add to basket" doesn't buy anything. Nothing is paid until you touch "Place order" or "Pay" at the very end.

It sounds obvious if you've done it a hundred times. If you haven't, it's the difference between having a look around and not daring to touch anything.

That's the kind of thing Ask Mavis is for. Not clever tech. Just saying the obvious bit, one step at a time, the way someone sitting next to you would.

Ask Mavis is a free app for people who find tech hard. Coming to Android in January.""",
     "#DigitalInclusion #Ecommerce #AgeingWell #InclusiveDesign")
post("2026-12-08", "Tue", "Facebook", "18:30", "The size of it: Christmas shopping online", "2026-12-08-online-shopping-over-65s.png", """
Christmas shopping online this year? You're in good company.

In 2020, 65% of people aged 65 and over in Great Britain had shopped online in the past year. Back in 2008 it was 16%. (Source: ONS)

If you're giving it a go, three things help:
- Check the website address is spelled exactly right before you buy.
- Pay by credit card or PayPal if you can. Never pay a shop by bank transfer.
- Track your parcel in the shop's own app, not from a link in a text.

Know someone doing their first online Christmas shop? Share this with them.""", "", ONS2020)

post("2026-12-22", "Tue", "LinkedIn", "08:00", "Behind the build: make the real way easy", "2026-12-22-wheres-my-parcel.png", """
This is the week for "where's my parcel?"

For a lot of people, tracking a delivery means finding their way round an app they've barely opened. So they wait for a text instead. And this time of year, the text that arrives is often a scam: a parcel held, a small fee, a link.

Ask Mavis has a guide that does the boring bit plainly. Open the shop's own app, find your orders, touch track. It also says, in plain words, that a text asking for a delivery fee is usually a scam.

The best scam protection isn't always a warning. Sometimes it's making the real way easy enough that people use it.

Ask Mavis is a free app for people who find tech hard. Coming to Android in January.""",
     "#ScamAwareness #DigitalInclusion #Christmas #AgeingWell")
post("2026-12-22", "Tue", "Facebook", "18:30", "Christmas: where's my parcel?", "2026-12-22-wheres-my-parcel.png", """
Waiting on a Christmas parcel? Check where it is in the shop's own app or website.

Sign in, touch "Your orders" or "My orders", then "Track package" or "Track delivery". It shows where it is and when it should arrive.

If a text says your parcel is held until you pay a small fee, don't tap the link. It's usually a scam. You can forward scam texts to 7726 for free.

Share this with someone waiting on a delivery this week.""")

post("2026-12-26", "Sat", "LinkedIn", "12:00", "Boxing Day: the notes on the telly", "2026-12-26-boxing-day-sticky-notes.png", """
Boxing Day. The new telly's up, the visitors have gone, and the screen's covered in sticky notes.

Press HOME first. NOT the red button. If it goes blue, press SOURCE.

I love those notes. They're one person taking the time to write it down, in plain words, for someone they care about. The trouble is they fall off, or the telly updates itself and the button's moved.

That's more or less what I'm building with Ask Mavis. The note that doesn't fall off. You say what's wrong in your own words and it reads you the fix, one step at a time.

It's free, and it's coming to Android in January.

What's the best note you've ever left, or been left?""",
     "#DigitalInclusion #PlainEnglish #AgeingWell #BoxingDay")
post("2026-12-26", "Sat", "Facebook", "18:30", "Boxing Day: the notes on the telly", "2026-12-26-boxing-day-sticky-notes.png", """
They set up the new telly. They left you a note. Then they drove home.

Whose house has sticky notes on the telly right now? 🙋

If the note's gone missing, two to remember: if the screen goes blue or says "No signal", press SOURCE or INPUT on the remote and try each one. And the Wi-Fi password is usually on a sticker on the router.

From January you'll be able to ask Mavis instead. Say what's wrong in your own words, and it reads you the fix one step at a time. Free on Android.

Tell us the best note you've left or been left, and tag whoever wrote it.""")

# ---------------- write ----------------
P.sort(key=lambda p: (p[0], p[3]))  # posting order: date, then time
def cell(t):
    return t.replace("|", "\\|").replace("\n\n", "<br><br>").replace("\n", "<br>")

fb = sum(1 for p in P if p[2] == "Facebook"); li = sum(1 for p in P if p[2] == "LinkedIn")
graphics = sorted({p[5] for p in P})
out = [f"""# Ask Mavis: posting calendar, 23 November to 27 December 2026

{fb} Facebook posts and {li} LinkedIn posts, using {len(graphics)} graphics (1080 x 1350, in `posts/`). One graphic serves both platforms on the same day; each platform has its own caption. Copy-ready captions are also in [`captions.md`](captions.md).

## How to post

- **Facebook** (the Ask Mavis page): late morning (around 11:00) or early evening (around 18:30). Tips and scam warnings go out at 11:00, when people are reading the news; features and Friday questions go out at 18:30, when families are home together.
- **LinkedIn** (your own profile): weekday mornings, around 08:00. Post from your personal profile, not a company page. Add the hashtags at the very end, on their own line.
- Upload the PNG as the image, paste the caption, then add the hashtags.
- **Comments are the point.** Reply to every comment in the first hour, in your own words. On the Friday teasers, post the answer as a comment that evening: aeroplane is **B**, the virus pop-up is **B**, the unscramble is **TABLET**.
- On scam posts, if someone says they've already paid or shared details, reply kindly and tell them to ring their bank on **159** straight away. Don't ask them to post details publicly.
- The rhythm: **Mon** Monday Fix (yellow), **Tue** Scam Watch (red, Facebook only), **Wed** Behind the build (LinkedIn) and a feature (Facebook) in blue, **Thu** word of the week or Practise with Mavis (green, Facebook only), **Fri** Feel-good Friday. Christmas week adds Christmas Eve, Christmas Day and Boxing Day posts. Sunday 27 December is a rest day: nothing goes out.
- Nothing here claims the app is on Google Play yet. It says "coming soon" and "coming to Android in January". If the launch date moves, update the 21, 23, 25 and 26 December captions and the 21, 23 and 26 December graphics.

## The calendar

| # | Date | Time | Platform | Theme | Image | Caption | Hashtags | Source |
|---|---|---|---|---|---|---|---|---|"""]
for i, (d, day, pl, tm, th, img, cap, tags, src) in enumerate(P, 1):
    s = f"[link]({src})" if src else ""
    out.append(f"| {i} | {day} {d} | {tm} | {pl} | {th} | [`{img}`](posts/{img}) | {cell(cap)} | {tags} | {s} |")
out.append("""
## Facts used, and where they come from

- **8 million adults in the UK lack basic digital skills** (14 December, LinkedIn): Good Things Foundation, Digital Nation 2026, """ + GTF + """. This came from a web search; the page itself could not be opened from the build machine, so open the link and check the wording before posting.
- **159** connects you to your own bank (Stop Scams UK service, works for most big UK banks). **7726** is the free number for forwarding scam texts. Both are already in the app's scam check.
- **Atkinson Hyperlegible** was designed by the Braille Institute for readers with low vision (23 November, LinkedIn).
- Everything else about the app (156 guides in 13 areas, Big/Bigger/Biggest, read aloud, slower speed, call/text my helper, scam check that never says "safe", practice ordering screen with fireworks, daily brain teaser, 47 badges and 7 levels from "Getting started" to "Tech legend", the badge names) is taken from the app's own code in `app/`.
- No users, reviews, quotes or results are claimed anywhere.
""")
open("calendar.md", "w").write("\n".join(out))

c = ["# Ask Mavis: captions ready to paste\n\nIn posting order. Hashtags go on the last line.\n"]
for i, (d, day, pl, tm, th, img, cap, tags, src) in enumerate(P, 1):
    c.append(f"---\n\n## {i}. {day} {d}, {tm} · {pl} · {th}\n\nImage: `posts/{img}`\n\n{cap}\n" + (f"\n{tags}\n" if tags else "") + (f"\nSource: {src}\n" if src else ""))
open("captions.md", "w").write("\n".join(c))
print(fb, "Facebook,", li, "LinkedIn,", len(graphics), "graphics")
