from pathlib import Path

import mido
import pytest

from drumbrain import config
from drumbrain.processor import DrumProcessor

EXAMPLE = Path(__file__).parent.parent / "config.example.toml"


class Clock:
    def __init__(self):
        self.t = 0.0

    def __call__(self):
        return self.t


@pytest.fixture
def setup():
    cfg = config.load(EXAMPLE)
    clock = Clock()
    return DrumProcessor(cfg, clock=clock), clock, cfg


def on(note, vel, ch=9):
    return mido.Message("note_on", note=note, velocity=vel, channel=ch)


def types(msgs):
    return [(m.type, getattr(m, "note", None)) for m in msgs]


def test_unknown_messages_pass_through(setup):
    p, _, _ = setup
    hh = mido.Message("control_change", control=4, value=100, channel=9)
    assert p.process(hh) == [hh]
    assert p.process(on(42, 80)) == [on(42, 80)]


def test_grab_cymbal_via_aftertouch_chokes_it(setup):
    p, _, _ = setup
    p.process(on(49, 110))
    out = p.process(mido.Message("polytouch", note=49, value=127, channel=9))
    assert ("polytouch", 49) in types(out)
    assert ("note_off", 49) in types(out)
    assert p.ringing.get("crash") is None
    # releasing the grab produces nothing
    assert p.process(mido.Message("polytouch", note=49, value=0, channel=9)) == []


def test_choke_hits_every_ringing_zone(setup):
    p, _, _ = setup
    p.process(on(49, 100))      # bow
    p.process(on(55, 100))      # edge
    out = p.process(mido.Message("polytouch", note=55, value=127, channel=9))
    offs = {m.note for m in out if m.type == "note_off"}
    assert offs == {49, 55}


def test_light_touch_on_ringing_cymbal_is_a_choke_not_a_hit(setup):
    p, clock, _ = setup
    p.process(on(49, 110))
    clock.t = 1.0
    out = p.process(on(49, 5))
    assert not any(m.type == "note_on" and m.velocity > 0 for m in out)
    assert ("note_off", 49) in types(out)


def test_light_touch_on_silent_cymbal_still_plays(setup):
    p, clock, _ = setup
    p.process(on(49, 110))
    clock.t = 10.0             # past the 6 s ring window
    out = p.process(on(49, 5))
    assert out[0].type == "note_on" and out[0].velocity > 0


def test_ride_soft_touch_disabled(setup):
    p, clock, _ = setup
    p.process(on(51, 100))
    clock.t = 0.5
    out = p.process(on(51, 5))
    assert out[0].type == "note_on"


def test_soft_taps_switch_to_hand_mode_and_get_boosted(setup):
    p, _, _ = setup
    assert not p.hands
    stick = p.process(on(38, 30))[0].velocity
    for _ in range(4):
        p.process(on(38, 30))
    assert p.hands
    hand = p.process(on(38, 30))[0].velocity
    assert hand > stick + 20


def test_hard_hit_returns_to_sticks(setup):
    p, _, _ = setup
    p.set_hands(True)
    p.process(on(38, 110))
    assert not p.hands


def test_hand_remap_and_matching_note_off(setup):
    p, _, cfg = setup
    tom = next(x for x in cfg.pads if x.name == "tom1")
    tom.hand_remap = {48: 60}
    p.set_hands(True)
    assert p.process(on(48, 40))[0].note == 60
    p.set_hands(False)  # mode flips while note is held
    off = p.process(mido.Message("note_off", note=48, channel=9))
    assert off[0].note == 60


def test_toggle_cc_footswitch(setup):
    p, _, cfg = setup
    cfg.hand_mode.toggle_cc = 64
    assert p.process(mido.Message("control_change", control=64, value=127)) == []
    assert p.hands
    p.process(mido.Message("control_change", control=64, value=0))
    assert not p.hands


def test_curve():
    c = config.Curve(gamma=0.5, floor=10)
    assert c.apply(127) == 127
    assert c.apply(0) == 0
    assert 10 < c.apply(20) < 127
