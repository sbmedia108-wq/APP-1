# Finding 20 testers

Google needs at least **12 testers who stay in for 14 days in a row** before Ask Mavis can go live. Ask 20, so a few dropping out doesn't matter. Aim for at least 8 people aged 70 or over, and a few sons and daughters who'll put it on a parent's phone.

What you need from each person: **the email address they use for the Google Play Store on their Android phone** (usually a Gmail address). iPhone users can't test yet; take their email for the waitlist instead.

Send by Thursday 31 December, so the test can start on **Monday 4 January**.

---

## 1. Message to send personally (WhatsApp, text or Facebook Messenger)

Change the name. Short enough to read on a phone.

> Hi [name], I've built an app called Ask Mavis. It helps with phone and TV problems: you tell it what's wrong in your own words, and it talks you through the fix one step at a time, in a friendly voice.
>
> Before it goes in the Play Store, Google needs a few people to try it for 2 weeks, from 4 January. Would you be one of them? It's free, and all you'd do is use it when something goes wrong (or have a go once a week) and tell me if anything confused you.
>
> You'd need an Android phone (not an iPhone). If you're up for it, just send me the email address you use for the Play Store. Thank you!

### If they say yes
> Brilliant, thank you! Around 4 January you'll get an email from Google Play with a link. Tap it, then tap "Install". If anything's confusing, that's exactly what I want to hear about. Just message me what happened and what you said to Mavis.

### For a son or daughter
> Hi [name], I've built an app called Ask Mavis that talks older people through phone and TV problems step by step, so you get fewer "how do I…" calls. Could you or your mum/dad test it for 2 weeks from 4 January? It needs an Android phone. If yes, send me the Play Store email address for whichever phone it'll go on.

---

## 2. Facebook post (post today, then the planned one on Wednesday 30 December)

> **Can you help me test Ask Mavis? 📱**
>
> I'm building an app that helps with phone and TV problems. You say what's wrong in your own words, "the telly's gone blue" or "my phone's frozen", and Mavis talks you through the fix, one step at a time.
>
> Before it goes in the Google Play Store, I need **20 people with Android phones** to try it for 2 weeks from 4 January. It's free. All you do is use it, and tell me what confused you.
>
> Especially if you're 70+, or you're the person your family rings when the Wi-Fi goes off. 😄
>
> Comment "Me" or message me, and I'll send you the details. (iPhone version later this year.)

Picture: the "Testers wanted" graphic for 30 December, or the palette-matched app screenshot.

---

## 3. Sign-up form (Google Forms)

**Title:** Test Ask Mavis for 2 weeks

**Description:** Thank you for helping. The test runs from Monday 4 January for 2 weeks. You'll get an email from Google Play with a link to install the app. We only use your details for the test, and delete them afterwards.

| Question | Type | Required |
|---|---|---|
| Your first name | Short answer | Yes |
| The email address you use for the Google Play Store | Short answer (email check on) | Yes |
| Who will use the app? (Me / My mum or dad / Someone else I help) | Multiple choice | Yes |
| Their age (Under 60 / 60–69 / 70–79 / 80+) | Multiple choice | Yes |
| How do they feel about phones and tablets? (Happy / Get by / Find them hard / Avoid them) | Multiple choice | No |
| Is it OK if we quote what you say, without your surname? (Yes / No) | Multiple choice | Yes |
| Anything else we should know? | Paragraph | No |

---

## 4. What to ask testers during the test

Send one message at the start and one at the end of each week. Keep it to one question at a time.

- **Day 1:** "Did it install all right? Try asking Mavis about something that's bothered you lately."
- **Day 4:** "Has Mavis understood you so far? If not, what did you say to it?"
- **Day 8:** "Is there anything you wished it could help with that it couldn't?"
- **Day 12:** "Would you, or your family, pay £3.99 a month for unlimited questions and photo help? (Scam help would always be free.)"
- **Day 14:** "Thank you! Please keep it installed until it's live. Would you leave an honest review when it's in the Play Store?"

Every phrase a tester says that Mavis gets wrong goes into `app/src/peoplesWords.ts` and `app/scripts/test-personas.ts`.
