# One Million Cookies

A Roblox collector game: you're tiny, a giant dropped 1,000,000 crumbs, and you're clearing them up.

**To play:** open `game/OneMillionCookies.rbxlx` in Roblox Studio (File > Open from File) and press Play.

## Tested so far
- Rules and pacing (`tests/rules.luau`): about an hour to the first rebirth, by estimate.
- The real scripts with a pretend player (`tests/playtest.luau`).
- **Not yet tested in Roblox Studio:** movement, feel, how the screen looks, phones, sound, several players at once.

## Where things are
- `src/shared/Config.luau`: every price, area, tool, bag and giant timing.
- `src/shared/Sounds.luau`: sound numbers and volumes.
- `src/shared/Rules.luau`: collecting, selling, buying, rebirth.
- `src/server`: runs the game. `src/client`: the screen, effects and audio.
- `map/build.luau`: builds the world. `build.sh` rebuilds everything and runs the tests.

If you change the game inside Studio, those changes live only in Studio: rebuilding from here won't include them.

## Sound
The files in `audio` must be uploaded to Roblox, then each number pasted into `Sounds.luau`.
Until then, stand-in Roblox sounds play and there is no music.

- Made from scratch by `audio/source/make.py`: everything except the giant.
- Made with ElevenLabs on a free plan: `giant_snore`, `giant_stir`, `giant_sneeze`. Free-plan audio is
  generally non-commercial, so replace these or remake them on a paid plan before selling anything.

## Later
Crates (earned coins only), outfits, decoratable cookie house, pay-once Robux upgrades.
Before any Robux sales, add session locking to `Saves.luau` so two servers can't save over each other.
