# Ask Mavis website

A one-page "Join the waitlist" website, plus a privacy notice page. Plain HTML, no build step, no trackers.

## Before it goes live

1. Make a free waitlist form (for example on Tally) and copy its link.
2. In `index.html`, replace both copies of `https://tally.so/r/YOUR-FORM` (search for `WAITLIST-LINK`).
3. Replace `hello@example.com` with the Ask Mavis email address.
4. In `privacy.html`, fill in everything in [square brackets] and delete the yellow note.

## Putting it online for free

Cloudflare Pages: sign in, choose Workers & Pages, then Create, then Pages, then Connect to Git. Pick this repository, set the build output directory to `website`, and leave the build command empty. Then add your domain under Custom domains.

## How it's online now (GitHub Pages, free)

The live site is served by GitHub Pages from the `site` branch, which holds only the files the page uses (copied from this folder, plus `.nojekyll` and, once the domain is known, a `CNAME` file). To update the live site, copy the changed files from `website/` onto the `site` branch and push it.

Domain DNS at Fasthosts: four A records for the bare domain (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a CNAME for `www` pointing to `sbmedia108-wq.github.io`.
