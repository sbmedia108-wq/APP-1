# Ask Mavis website

A one-page "Join the waitlist" website, plus a privacy notice page. Plain HTML, no build step, no trackers.

## Before it goes live

1. Make a free waitlist form (for example on Tally) and copy its link.
2. In `index.html`, replace both copies of `https://tally.so/r/YOUR-FORM` (search for `WAITLIST-LINK`).
3. Replace `hello@example.com` with the Ask Mavis email address.
4. In `privacy.html`, fill in everything in [square brackets] and delete the yellow note.

## Putting it online for free

Cloudflare Pages: sign in, choose Workers & Pages, then Create, then Pages, then Connect to Git. Pick this repository, set the build output directory to `website`, and leave the build command empty. Then add your domain under Custom domains.

## How it's online now (Cloudflare, free plan)

- `askmavis.online` and `www.askmavis.online` are on the owner's Cloudflare account (Free plan). `www` redirects to the bare domain.
- They are served by a small Cloudflare Worker called `ask-mavis` (test address: https://ask-mavis.askmavis.workers.dev). It reads the files straight from the `site` branch of this repository on GitHub, so **to update the live site, update the `site` branch**: copy the changed files from `website/` onto it and push. Changes show within about 5 minutes.
- The Worker's code is kept in `website/cloudflare-worker.js` for reference.
- The domain is registered at Fasthosts; its nameservers must be Cloudflare's: `ignacio.ns.cloudflare.com` and `magdalena.ns.cloudflare.com`.
- The `site` branch also has a `CNAME` file and `.nojekyll`, left over from the GitHub Pages option. They do no harm.

## Email

- Waitlist sign-ups are saved in the Cloudflare KV namespace `ask-mavis-waitlist` and each one is emailed to the owner's Gmail (Cloudflare Email Routing + the Worker's `send_email` binding). To see everyone who has signed up: Cloudflare dashboard → Storage & Databases → KV → ask-mavis-waitlist (keys starting `s:`).
- `hello@askmavis.online` forwards to the owner's Gmail (Cloudflare Email Routing rule "hello to Gmail").
- Visitor counts: Cloudflare dashboard → Analytics & Logs → Web Analytics (askmavis.online). No cookies.
