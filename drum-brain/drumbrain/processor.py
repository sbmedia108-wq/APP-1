"""The brain: takes MIDI from the kit, returns the MIDI to send to the sound engine.

Pure logic, no hardware — so it's easy to test and tweak.
"""
from __future__ import annotations

import time
from typing import Callable

import mido

from .config import Config, Pad


class DrumProcessor:
    def __init__(self, cfg: Config, clock: Callable[[], float] = time.monotonic,
                 on_event: Callable[[str], None] | None = None):
        self.cfg = cfg
        self.clock = clock
        self.log = on_event or (lambda _msg: None)
        self.by_note: dict[int, Pad] = {n: pad for pad in cfg.pads for n in pad.notes}
        self.hands = cfg.hand_mode.start_on
        self._soft_streak = 0
        # cymbal name -> {out_note: (time_struck, channel)} for everything still ringing
        self.ringing: dict[str, dict[int, tuple[float, int]]] = {}
        # in_note -> out_note used for its note-on, so note-offs match even if mode flips mid-note
        self._active_out: dict[int, int] = {}

    # ---- public ---------------------------------------------------------

    def process(self, msg: mido.Message) -> list[mido.Message]:
        if msg.type == "note_on" and msg.velocity > 0:
            out = self._note_on(msg)
        elif msg.type == "note_off" or (msg.type == "note_on" and msg.velocity == 0):
            out = self._note_off(msg)
        elif msg.type == "polytouch":
            out = self._aftertouch(msg)
        elif msg.type == "control_change":
            out = self._cc(msg)
        else:
            out = [msg]
        return [self._channel(m) for m in out]

    def set_hands(self, on: bool, why: str = "") -> None:
        if on != self.hands:
            self.hands = on
            self.log(f"{'HAND' if on else 'STICK'} mode{f' ({why})' if why else ''}")

    # ---- handlers -------------------------------------------------------

    def _note_on(self, msg):
        hm = self.cfg.hand_mode
        if hm.toggle_note is not None and msg.note == hm.toggle_note:
            self.set_hands(not self.hands, "toggle pad")
            return []

        pad = self.by_note.get(msg.note)
        if pad is None:
            return [msg]

        if pad.kind == "cymbal" and pad.choke and self._is_soft_touch_choke(pad, msg):
            return self._choke(pad, "light touch")

        if pad.kind == "drum":
            self._auto_detect(msg.velocity)

        out_note = self._out_note(pad, msg.note)
        velocity = self._velocity(pad, msg.velocity)
        self._active_out[msg.note] = out_note
        if pad.kind == "cymbal":
            self.ringing.setdefault(pad.name, {})[out_note] = (self.clock(), msg.channel)
        return [msg.copy(note=out_note, velocity=velocity)]

    def _note_off(self, msg):
        pad = self.by_note.get(msg.note)
        if pad is None:
            return [msg]
        out_note = self._active_out.pop(msg.note, self._out_note(pad, msg.note))
        # Cymbals ring past their note-off (kits send note-off almost instantly),
        # so a note-off does NOT clear "ringing" — only a choke or the window does.
        return [msg.copy(note=out_note)]

    def _aftertouch(self, msg):
        pad = self.by_note.get(msg.note)
        if pad is None or pad.kind != "cymbal" or not pad.choke or not pad.choke.aftertouch:
            return [msg]
        if msg.value > 0:
            return self._choke(pad, "grab")
        return []  # release of the grab: nothing to do, the cymbal is already silent

    def _cc(self, msg):
        hm = self.cfg.hand_mode
        if hm.toggle_cc is not None and msg.control == hm.toggle_cc:
            self.set_hands(msg.value >= 64, "footswitch")
            return []
        for pad in self.cfg.pads:
            if pad.choke and pad.choke.cc == msg.control:
                return self._choke(pad, "cc") if msg.value >= pad.choke.cc_threshold else []
        return [msg]  # hi-hat pedal (CC4) etc. pass straight through

    # ---- choke ----------------------------------------------------------

    def _is_soft_touch_choke(self, pad: Pad, msg) -> bool:
        c = pad.choke
        if not c.soft_touch or msg.velocity > c.soft_touch_max_velocity:
            return False
        return bool(self._still_ringing(pad))

    def _still_ringing(self, pad: Pad) -> dict[int, tuple[float, int]]:
        window = pad.choke.soft_touch_window_ms / 1000.0
        now = self.clock()
        ring = self.ringing.get(pad.name, {})
        for note in [n for n, (t, _) in ring.items() if now - t > window]:
            del ring[note]
        return ring

    def _choke(self, pad: Pad, why: str) -> list[mido.Message]:
        ring = self.ringing.pop(pad.name, {})
        notes = ring or {self._out_note(pad, n): (0.0, 9) for n in pad.notes}
        out = []
        for mode in pad.choke.output:
            if mode == "aftertouch":
                for note, (_, ch) in notes.items():
                    out += [mido.Message("polytouch", note=note, value=127, channel=ch),
                            mido.Message("polytouch", note=note, value=0, channel=ch)]
            elif mode == "noteoff":
                for note, (_, ch) in notes.items():
                    out.append(mido.Message("note_off", note=note, velocity=0, channel=ch))
            elif mode == "note" and pad.choke.choke_note is not None:
                ch = next(iter(notes.values()))[1]
                out += [mido.Message("note_on", note=pad.choke.choke_note, velocity=100, channel=ch),
                        mido.Message("note_off", note=pad.choke.choke_note, velocity=0, channel=ch)]
        self.log(f"choke {pad.name} ({why})")
        return out

    # ---- hands vs sticks ------------------------------------------------

    def _auto_detect(self, velocity: int) -> None:
        hm = self.cfg.hand_mode
        if not hm.auto:
            return
        if velocity >= hm.auto_stick_velocity:
            self._soft_streak = 0
            self.set_hands(False, "hard hit")
        elif velocity <= hm.auto_soft_velocity:
            self._soft_streak += 1
            if self._soft_streak >= hm.auto_soft_hits:
                self.set_hands(True, "soft taps")
        # medium hits: leave the mode alone

    def _out_note(self, pad: Pad, note: int) -> int:
        if self.hands and note in pad.hand_remap:
            return pad.hand_remap[note]
        return pad.remap.get(note, note)

    def _velocity(self, pad: Pad, velocity: int) -> int:
        if self.hands and pad.kind == "drum":
            return (pad.hand_curve or self.cfg.hand_mode.curve).apply(velocity)
        return pad.curve.apply(velocity)

    def _channel(self, msg):
        ch = self.cfg.output_channel
        if ch is not None and hasattr(msg, "channel"):
            return msg.copy(channel=ch - 1)
        return msg
