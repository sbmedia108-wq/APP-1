# One Million Cookies

A Roblox collector game: you're tiny, a giant dropped 1,000,000 crumbs, and you're clearing them up.

**To play:** open `game/OneMillionCookies.rbxlx` in Roblox Studio (File > Open from File) and press Play.

## Tested so far
- `tests/rules.luau`: the rules and pacing, about an hour to the first rebirth by estimate.
- `tests/playtest.luau`: the real scripts with a pretend player. Not physics, feel or sound.
- Played in Studio: version 2. **Version 3 not yet.** Real purchases, worldwide leaderboards, invites and friend bonuses
  only work in a published game, so they need testing there.

## Robux extras
Four pay-once passes in `Config.Passes`. Create each one in the Creator Dashboard, then put its number in `Id` and make sure
the prices match. While `Id` is 0, Studio gives the pass free for testing and the live game says "Not on sale yet".

## The 3D giant
`model/CookieGiant.glb` is made by `model/giant.py`. In Studio: File > Import, choose the file, Import, then save the place.
Press Play and the game finds him, lines him up and swaps him in. Without the import, the simple giant is used.
Every new copy of the place file needs him importing again.

## Playing together
Worldwide top tens, +10% crumbs per friend in the server (up to 3), and a party jar that everyone's sales fill.

## Where things are
- `src/shared/Config.luau`: every price, area, tool, bag and giant timing.
- `src/shared/Sounds.luau`: sound numbers and volumes.
- `src/shared/Rules.luau`: collecting, selling, buying, rebirth.
- `src/server`: runs the game. `src/client`: the screen, effects and audio.
- `map/build.luau`: builds the world. `map/obby.luau`: builds the obby and checks every jump is possible.
- `build.sh` rebuilds everything and runs the tests.

If you change the game inside Studio, those changes live only in Studio: rebuilding from here won't include them.

## The obby
100 checkpoints in twenty sections, spiralling up a cake tower beside the table. Enter by the blue pad or the Travel button.
Coins once per checkpoint per rebirth, 10,000 for each finish, and +25% crumbs forever for the first finish.
The giant can't catch climbers.

## Sound
All audio is original, made by `audio/source/make.py`. Roblox only plays audio uploaded to your account: upload the files in
`audio`, then paste each number into `Sounds.luau`. Until then, simple stand-in sounds and a built-in music box play.

## Later
Crates (earned coins only), outfits, decoratable cookie house.
