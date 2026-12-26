# Doodle Daze website

A plain static site: no build step, no server, no database.

- `products.js`: products and prices. Edit this to change the shop.
- `img/`: photos. Each product photo is named after the product's `id`.
- `index.html`, `styles.css`, `app.js`: the page, its look, and how it behaves.

Preview it: `python3 -m http.server` in this folder, then open http://localhost:8000

Orders are not paid for on the site. Visitors build a list and email it, or paste it into a Facebook message.

To put it live, connect this repository to a static host and set the output folder to `site`, with no build command.
