# Setting up hello@sitequeue.uk

Why: emails from a Gmail address look dodgy to contractors and often land in spam. A proper company address fixes both.

**You need from Luke:** the login for wherever sitequeue.uk is registered (GoDaddy, 123 Reg, Namecheap, IONOS or similar), or him to sit with you on a quick screen share.

**Cost:** Google Workspace Business Starter is about £6–£7 per user per month. One user (Luke) is enough. hello@ can be a free alias on his account.

## Steps (Google Workspace)

1. Go to **workspace.google.com** and choose **Get started**. Business name: Site Queue. Number of employees: Just you.
2. Use the existing domain **sitequeue.uk**.
3. Create the main account: **luke@sitequeue.uk**.
4. **Verify the domain:** Google gives you a TXT record. Log in to the domain registrar, open the DNS settings for sitequeue.uk, and add that TXT record. It can take up to an hour to verify.
5. **Turn on Gmail:** Google gives you MX records. Add them in the same DNS settings, and remove any old MX records.
6. **Add the alias:** Admin console, then Users, then Luke, then **Add alternate email**: hello@sitequeue.uk.
7. **SPF:** add a TXT record on the root domain: `v=spf1 include:_spf.google.com ~all` (if one already exists, merge it rather than adding a second).
8. **DKIM:** Admin console, then Apps, Google Workspace, Gmail, **Authenticate email**. Generate the record, add it as a TXT record in DNS, then press **Start authentication**.
9. **DMARC:** add a TXT record named `_dmarc` with the value `v=DMARC1; p=none; rua=mailto:luke@sitequeue.uk`.
10. **Check it works:** send a test email to your own Gmail, open it, choose **Show original**, and look for **SPF: PASS**, **DKIM: PASS** and **DMARC: PASS**.

## Then

- Swap the Gmail address on the website for hello@sitequeue.uk.
- **Warm the inbox up:** send a few normal emails from it each day for a week before the outreach starts. A brand-new address that suddenly sends 20 cold emails a day gets flagged as spam.
- Add Luke's email signature:

> Luke Valvona
> Founder, Site Queue
> sitequeue.uk · Try the demo: demo.sitequeue.uk
