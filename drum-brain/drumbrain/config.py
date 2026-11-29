"""Loads the TOML config that describes your kit's pads and how they should behave."""
from __future__ import annotations

import tomllib
from dataclasses import dataclass, field
from pathlib import Path


@dataclass
class Curve:
    """Velocity curve: out = floor + (127 - floor) * (in/127) ** gamma, times gain.

    gamma < 1 boosts soft hits (good for hands), gamma > 1 makes soft hits softer.
    """
    gamma: float = 1.0
    gain: float = 1.0
    floor: int = 1

    def apply(self, velocity: int) -> int:
        if velocity <= 0:
            return 0
        shaped = (velocity / 127.0) ** self.gamma
        out = self.floor + (127 - self.floor) * shaped
        return max(1, min(127, round(out * self.gain)))


@dataclass
class Choke:
    # How the kit tells us the cymbal was grabbed:
    aftertouch: bool = True          # poly aftertouch on the cymbal's note (Roland, Yamaha, many Alesis)
    cc: int | None = None            # or a control-change number some modules send instead
    cc_threshold: int = 64
    soft_touch: bool = False         # fallback for kits with no choke sensor: a very light touch
    soft_touch_max_velocity: int = 8 #   on a ringing cymbal counts as a grab, not a hit
    soft_touch_window_ms: int = 6000
    # How we tell the sound engine to stop the cymbal:
    output: list[str] = field(default_factory=lambda: ["aftertouch", "noteoff"])
    choke_note: int | None = None    # for output "note": a VST's dedicated "choke" articulation


@dataclass
class Pad:
    name: str
    kind: str                        # "drum" or "cymbal"
    notes: list[int]                 # notes the kit sends for this pad (head, rim, bow, edge...)
    remap: dict[int, int] = field(default_factory=dict)       # stick mode: in note -> out note
    hand_remap: dict[int, int] = field(default_factory=dict)  # hand mode: in note -> out note
    curve: Curve = field(default_factory=Curve)
    hand_curve: Curve | None = None
    choke: Choke | None = None


@dataclass
class HandMode:
    start_on: bool = False
    toggle_note: int | None = None   # hit this pad/note to flip between sticks and hands
    toggle_cc: int | None = None     # or a CC (e.g. a footswitch) — value >= 64 = hands
    auto: bool = True                # guess hands vs sticks from how hard you're playing
    auto_soft_velocity: int = 45     # hits at or below this look like hand taps...
    auto_soft_hits: int = 4          # ...this many in a row switches to hands
    auto_stick_velocity: int = 90    # one hit above this switches back to sticks
    curve: Curve = field(default_factory=lambda: Curve(gamma=0.6, gain=1.0, floor=10))


@dataclass
class Config:
    pads: list[Pad]
    hand_mode: HandMode
    input_port: str | None = None
    output_port: str = "Drum Brain"
    output_channel: int | None = None  # 1-16, or None to keep the kit's channel


def _int_keys(d: dict) -> dict[int, int]:
    return {int(k): int(v) for k, v in d.items()}


def _curve(d: dict | None) -> Curve | None:
    return Curve(**d) if d else None


def load(path: str | Path) -> Config:
    with open(path, "rb") as f:
        raw = tomllib.load(f)

    pads = []
    for name, p in raw.get("pads", {}).items():
        choke = Choke(**p["choke"]) if "choke" in p else None
        if choke is None and p.get("type") == "cymbal":
            choke = Choke()
        pads.append(Pad(
            name=name,
            kind=p.get("type", "drum"),
            notes=[int(n) for n in p["notes"]],
            remap=_int_keys(p.get("remap", {})),
            hand_remap=_int_keys(p.get("hand_remap", {})),
            curve=_curve(p.get("curve")) or Curve(),
            hand_curve=_curve(p.get("hand_curve")),
            choke=choke,
        ))

    hm_raw = dict(raw.get("hand_mode", {}))
    hm_curve = _curve(hm_raw.pop("curve", None))
    hand_mode = HandMode(**hm_raw)
    if hm_curve:
        hand_mode.curve = hm_curve

    io = raw.get("midi", {})
    return Config(
        pads=pads,
        hand_mode=hand_mode,
        input_port=io.get("input"),
        output_port=io.get("output", "Drum Brain"),
        output_channel=io.get("output_channel"),
    )
