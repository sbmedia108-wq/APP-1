# Site Queue outreach agent: setup

A small agent that lives in a Google Sheet and works in the Gmail account you send from. **It never sends anything itself.** It puts emails in your Drafts folder, you check them and press send.

## What it does every morning (about 6am)

1. **Spots what you've sent**, and marks it in the sheet.
2. **Spots replies.** It labels them "Site Queue/Replied" in Gmail, and Claude writes a suggested answer in your voice, signed from you as a draft in the same thread.
3. **Spots "no thanks"**, marks the company "Opted out", and never drafts to them again.
4. **Spots bounces**, and marks them so you can find a better address.
5. **Writes follow-ups.** If nobody replies after 4 working days, it drafts one short follow-up in the same thread. After that, it stops.
6. **Finds missing addresses.** Claude searches the web for an email address the company publishes itself. It never guesses. Each one goes in as **"Check address"** with the page it came from, and you OK it.
7. **Drafts today's new emails.** That's 8 a day, so the new inbox doesn't get flagged as spam.
8. **Emails you a summary** of what's waiting.

## Set it up (about 20 minutes, on a computer)

**Sending from your own email:** Luke asked for the emails to come from Sam's own address, so install it in that Gmail account. The script only touches the drafts it makes and the threads it's tracking, and it only reads replies to those.

1. **Sign in to Google as the account you'll send from** (your own email).
2. **Make the sheet.** In Google Drive, go to **New → Google Sheets**. Then **File → Import → Upload**, choose `outreach.csv`, and pick **"Replace current sheet"**. Name the sheet "Site Queue outreach".
3. **Add the script.** In the sheet, go to **Extensions → Apps Script**. Delete what's there, paste in everything from `Code.gs`, and press **Save**.
4. **Add the Claude key (for the AI parts).** You can skip this, and the agent still drafts, tracks and follows up. It just won't find addresses or suggest replies.
   - Go to **console.anthropic.com**, sign up, add a card, then **API keys → Create key**. This is separate from a Claude subscription and is pay-as-you-go.
   - Set a low monthly spend limit there, e.g. £10. The whole list should cost a few pounds: pennies per suggested reply, a bit more per address lookup because it searches the web.
   - Back in Apps Script, go to **Project Settings** (the cog) **→ Script properties → Add**. Name it `ANTHROPIC_API_KEY` and paste the key as the value. Never paste the key anywhere else.
5. **Turn it on.** Reload the sheet. A **Site Queue** menu appears. Click **Site Queue → Turn on daily run**.
   - Google asks for permission. Because it's your own script, it says "Google hasn't verified this app". Click **Advanced → Go to (unsafe)**, then **Allow**. It only gets access to this account's Gmail and this sheet.
6. **Do a first run.** Click **Site Queue → Run now (everything)**. Check your Drafts folder. The first 8 emails should be there.

## Your daily routine (10 minutes, on your phone)

- **Morning email:** read the summary.
- **Gmail → Drafts:** read each one, fix anything, and press send. Weekday mornings, 7:30 to 9am, is best.
- **Sheet, yellow rows ("Check address"):** open the source link, make sure it's a real business address (not customer care or careers), then change the status to **Ready**. Tomorrow it'll be drafted.
- **Green rows ("Replied"):** the suggested answer is in Drafts, in the same thread. Edit it and send it, or pass it to Luke.

## Statuses in the sheet

| Status | Meaning | Who moves it on |
| --- | --- | --- |
| Needs address | No email yet | The agent looks one up |
| Check address | The agent found one | **You** check it, then set it to Ready |
| No address found | Nothing published | **You** find a person on LinkedIn, put the email in "To", and set it to Ready |
| Ready | Good to go | The agent drafts it (8 a day, local first) |
| Drafted | In your Drafts | **You** send it |
| Sent | Sent, waiting | The agent watches for a reply |
| Follow-up drafted | A follow-up is in Drafts | **You** send it |
| Followed up | Both sent | Done unless they reply |
| Replied | They answered | **You** send the suggested reply |
| Opted out | They said no thanks | **Never email again** |
| Bounced | The address didn't work | **You** find another, then set it to Ready |
| Skip | Don't contact | |

You can type an address or change a status yourself at any time. The agent picks it up on the next run.

## Good to know

- To change how many are drafted a day, edit `NEW_DRAFTS_PER_DAY` at the top of the script. After 3 to 4 weeks with no bounce problems, 15 to 20 a day is fine.
- If you delete a draft without sending it, set that row back to **Ready** so it gets redrafted.
- To stop everything, click **Site Queue → Turn off daily run**.
- The suggested replies only use the facts in the script's `ABOUT_SITE_QUEUE` section: prices, the offer and the launch date. When something changes, update that section so the replies stay right.
