# Not Tonight

A 3D home invasion comedy game. You're a kid, you're home alone, and two burglars picked the wrong house.

- `npm install` then `npm run dev` to play in a browser
- `npm run build` makes one self-contained file, `dist/index.html`
- `npm test` has a bot play every night of every house (build first)
- `npm run android` builds the Android app (needs the Android SDK)

## Where things live

- `src/rules.js`: every number, trap, skill, unlock and joke
- `src/houses.js`: the four floor plans
- `src/layout.js`: walls, collisions and pathfinding
- `src/game.js`: the game itself and the burglars' brains
- `src/models.js`: all the 3D models, built in code
- `src/main.js`, `src/style.css`: menus, display and controls

Keyboard: WASD or arrows to move, Space to place a trap, E to use things, F to throw a shoe, Q to switch trap, P to pause.

## The look
Everything is drawn like a hand-inked cartoon: two-tone shading and black outlines (`fuse`, `outline` and `Baker` in `src/models.js`). `fuse` melts a model's plain parts into one mesh per moving part, so call it on any new model. Mark a part `userData.noInk` to colour it without an outline. Decorative mess lives in `src/clutter.js`; it never blocks anyone. The title page is `src/title.jpg`.
