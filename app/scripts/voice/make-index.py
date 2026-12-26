"""Writes src/voiceClips.ts: each sentence mapped to its recording in assets/voice/.
Only sentences whose recording exists are listed. Run after cut.py.
python3 scripts/voice/make-index.py"""
import json, os, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, "..", "..")
lines = json.load(open(os.path.join(HERE, "lines.json")))
rows, missing = [], []
for l in lines:
    name = hashlib.sha1(l["text"].encode()).hexdigest()[:12] + ".mp3"
    if os.path.exists(os.path.join(APP, "assets", "voice", name)):
        rows.append(f'  {json.dumps(l["text"], ensure_ascii=False)}: require("../assets/voice/{name}"),')
    else:
        missing.append(l["text"])
with open(os.path.join(APP, "src", "voiceClips.ts"), "w") as f:
    f.write("// Made by scripts/voice/make-index.py: every sentence of the built-in help,\n"
            "// mapped to its recording in Maeve's voice (Fish Audio). Don't edit by hand.\n"
            "export const CLIPS: Record<string, number> = {\n" + "\n".join(rows) + "\n};\n")
print(f"{len(rows)} sentences recorded, {len(missing)} not yet")
