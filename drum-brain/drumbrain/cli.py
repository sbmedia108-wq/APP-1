"""Command line:

    python -m drumbrain ports                 list MIDI devices
    python -m drumbrain monitor               show exactly what your kit sends (use this first!)
    python -m drumbrain run config.toml       start processing
"""
from __future__ import annotations

import argparse
import sys

import mido

from . import config as config_mod
from .processor import DrumProcessor


def _pick_input(name: str | None) -> str:
    names = mido.get_input_names()
    if not names:
        sys.exit("No MIDI inputs found. Is the kit plugged in over USB and switched on?")
    if name:
        for n in names:
            if name.lower() in n.lower():
                return n
        sys.exit(f"No input matching {name!r}. Found: {names}")
    if len(names) == 1:
        return names[0]
    sys.exit(f"Several MIDI inputs found, set [midi] input in the config to one of: {names}")


def _open_output(name: str):
    for n in mido.get_output_names():
        if name.lower() in n.lower():
            return mido.open_output(n)
    try:
        return mido.open_output(name, virtual=True)  # macOS / Linux
    except (NotImplementedError, OSError):
        sys.exit(f"Couldn't find or create output {name!r}. On Windows, install loopMIDI, "
                 f"create a port called {name!r}, then run again.")


def cmd_ports(_args):
    print("Inputs: ", *mido.get_input_names(), sep="\n  ")
    print("Outputs:", *mido.get_output_names(), sep="\n  ")


def cmd_monitor(args):
    port = _pick_input(args.input)
    print(f"Listening to {port}. Hit every pad, grab every cymbal. Ctrl+C to stop.\n")
    with mido.open_input(port) as inp:
        for msg in inp:
            if msg.type != "clock" and msg.type != "active_sensing":
                print(msg)


def cmd_run(args):
    cfg = config_mod.load(args.config)
    proc = DrumProcessor(cfg, on_event=lambda e: print(f"  * {e}"))
    in_name = _pick_input(args.input or cfg.input_port)
    with mido.open_input(in_name) as inp, _open_output(cfg.output_port) as out:
        print(f"{in_name}  ->  Drum Brain  ->  {out.name}")
        print(f"Mode: {'HANDS' if proc.hands else 'STICKS'}. Ctrl+C to stop.")
        for msg in inp:
            for m in proc.process(msg):
                out.send(m)
                if args.verbose:
                    print(f"    {msg}  =>  {m}")


def main(argv=None):
    ap = argparse.ArgumentParser(prog="drumbrain")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("ports").set_defaults(fn=cmd_ports)
    m = sub.add_parser("monitor")
    m.add_argument("--input")
    m.set_defaults(fn=cmd_monitor)
    r = sub.add_parser("run")
    r.add_argument("config")
    r.add_argument("--input")
    r.add_argument("-v", "--verbose", action="store_true")
    r.set_defaults(fn=cmd_run)
    args = ap.parse_args(argv)
    try:
        args.fn(args)
    except KeyboardInterrupt:
        print("\nbye")


if __name__ == "__main__":
    main()
