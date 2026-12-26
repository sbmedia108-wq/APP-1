"""Put individually re-recorded sentences in place.
python3 scripts/voice/place.py REDO.json "INDEX TASK_ID" ...   (downloads each from Fish Audio, trims, saves over the old clip)"""
import hashlib, json, os, subprocess, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "..", "assets", "voice")
redo = json.load(open(sys.argv[1]))
for pair in sys.argv[2:]:
    i, task = pair.split()
    text = redo[int(i)]["text"]
    raw = f"/tmp/redo-{task}.mp3"
    data = urllib.request.urlopen(f"https://platform.r2.fish.audio/tasks/2026-12-26/{task}.mp3").read()
    # Some files start with two ID3 tags in a row, which ffmpeg can't read: drop the first.
    while data[:3] == b"ID3" and data[10 + ((data[6] << 21) | (data[7] << 14) | (data[8] << 7) | data[9]):][:3] == b"ID3":
        data = data[10 + ((data[6] << 21) | (data[7] << 14) | (data[8] << 7) | data[9]):]
    open(raw, "wb").write(data)
    dest = os.path.join(OUT, hashlib.sha1(text.encode()).hexdigest()[:12] + ".mp3")
    filt = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,"
            "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,adelay=60:all=1,apad=pad_dur=0.1")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", filt, "-ac", "1", "-ar", "24000", "-b:a", "40k", dest], check=True)
    os.remove(raw)
    print("placed", i, text[:50])
