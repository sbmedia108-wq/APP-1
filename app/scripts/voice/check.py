"""Checking a batch's clips with a transcription.

make: python3 scripts/voice/check.py make BATCH.json MARKER.mp3 OUT.mp3
      joins the batch's clips in order with the marker word ("Pineapple") between them.
compare: python3 scripts/voice/check.py compare BATCH.json TRANSCRIPT.txt
      splits the transcript at each "Pineapple" and compares each piece with its sentence.
"""
import difflib, hashlib, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.path.join(HERE, "..", "..", "assets", "voice")
lines = json.load(open(os.path.join(HERE, "lines.json")))
name = lambda t: hashlib.sha1(t.encode()).hexdigest()[:12] + ".mp3"
NUM = {"0":"zero","1":"one","2":"two","3":"three","4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine","10":"ten","30":"thirty","60":"sixty","20":"twenty","15":"fifteen","12":"twelve","11":"eleven","13":"thirteen","14":"fourteen","16":"sixteen","17":"seventeen","18":"eighteen","19":"nineteen","100":"hundred","999":"nine nine nine","111":"one one one","159":"one five nine","7726":"seven seven two six","42":"forty two"}

def words(t):
    t = t.lower().replace("’", "'").replace("wi-fi", "wifi").replace("e-mail", "email")
    out = []
    for w in re.findall(r"[a-z0-9']+", t):
        out.extend(NUM.get(w, w).split())
    return out

def make(batch, marker, out):
    idx = json.load(open(batch))
    lst = out + ".txt"
    with open(lst, "w") as f:
        for i in idx:
            f.write(f"file '{os.path.abspath(os.path.join(VOICE, name(lines[i]['text'])))}'\n")
            f.write(f"file '{os.path.abspath(marker)}'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-ac", "1", "-ar", "24000", "-b:a", "32k", out], check=True)
    print(out, os.path.getsize(out))

def compare(batch, transcript):
    idx = json.load(open(batch))
    text = open(transcript).read()
    parts = re.split(r"pine ?apple[.!?,]?", text, flags=re.I)
    parts = [p for p in parts]
    if parts and not parts[-1].strip(): parts = parts[:-1]
    bad = []
    if len(parts) != len(idx):
        print(f"MARKERS: found {len(parts)} pieces for {len(idx)} clips")
    for n, i in enumerate(idx):
        want = words(lines[i]["voice"]); got = words(parts[n]) if n < len(parts) else []
        r = difflib.SequenceMatcher(None, want, got).ratio()
        if r < 0.85: bad.append((n, round(r, 2), lines[i]["voice"], parts[n].strip() if n < len(parts) else ""))
    print(f"{len(idx) - len(bad)} of {len(idx)} clips match their sentence")
    for b in bad: print("  CHECK", b)

if __name__ == "__main__":
    {"make": make, "compare": compare}[sys.argv[1]](*sys.argv[2:])
