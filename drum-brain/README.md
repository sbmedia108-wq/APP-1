# Drum Brain

A small program that sits between your electronic drum kit and your drum sounds and makes the kit act more like real drums:

- **Cymbal choke.** Grab a cymbal and it goes silent. It uses the kit's choke sensor (aftertouch) if there is one. If your pads have no sensor, a feather-light touch on a ringing cymbal counts as a grab.
- **Hand playing.** When you tap with your fingers or palms, it notices (a run of soft hits) and switches to a hand velocity curve so the soft taps actually sound. A hard stick hit switches it back. You can also flip modes with a spare pad or a footswitch, and send hand hits to bongo/conga sounds (or your drum software's hand sounds).

```
[ e-kit ] --USB MIDI--> [ Drum Brain ] --MIDI--> [ drum software: EZdrummer / SSD5 / MT Power Drum / DAW ]
```

It can't be flashed into the kit's own module, because manufacturers lock that firmware. It runs on a laptop or a Raspberry Pi, and the sounds come from drum software.

## Setup

1. Install Python 3.11+, then: `pip install -r requirements.txt`
2. Plug the kit in over USB. **Windows only:** install [loopMIDI](https://www.tobias-erichsen.de/software/loopmidi.html) and create a port named `Drum Brain`.
3. See what your kit sends: `python -m drumbrain monitor`. Hit every pad and **grab every cymbal**. If grabbing prints `polytouch`, the kit has choke sensors. If it prints nothing, turn on `soft_touch` for that cymbal.
4. `cp config.example.toml config.toml` and fix the note numbers to match what you saw.
5. Run it: `python -m drumbrain run config.toml -v`
6. In your drum software, pick **Drum Brain** as the MIDI input, not the kit.

## Tuning

| Problem | Change |
|---|---|
| Hand taps still too quiet | lower `hand_mode.curve.gamma` (e.g. 0.45) or raise `floor` |
| Switches to hands while playing soft with sticks | raise `auto_soft_hits`, lower `auto_soft_velocity`, or set `auto = false` and use `toggle_note` / `toggle_cc` |
| Light cymbal taps get muted | lower `soft_touch_max_velocity`, or `soft_touch = false` |
| Grab doesn't mute | check `choke.output`. Most VSTs want `"aftertouch"`, samplers want `"noteoff"` |

Run the tests: `python -m pytest`
