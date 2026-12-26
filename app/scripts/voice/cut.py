"""Cut one recorded batch into one clip per sentence.

Each batch was recorded as its sentences joined by "[long pause]". This finds
those pauses in the audio, checks there is exactly one per gap between
sentences, and saves each sentence as its own small MP3 in assets/voice/.

python3 scripts/voice/cut.py BATCH.mp3 BATCH.json      (needs ffmpeg)
BATCH.json is the list of positions in lines.json that the batch holds.
"""
import hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "assets", "voice")


def clip_name(text):
    return hashlib.sha1(text.encode()).hexdigest()[:12] + ".mp3"


def duration(mp3):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3], capture_output=True, text=True, check=True)
    return float(out.stdout)


def silences(mp3, min_gap):
    err = subprocess.run(["ffmpeg", "-i", mp3, "-af", f"silencedetect=noise=-40dB:d={min_gap}", "-f", "null", "-"], capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(starts, ends))


# Batch-specific settings, found by checking each batch's clips with a transcription.
SHORT_PAUSE = float(os.environ.get("SHORT_PAUSE", "0.3"))  # cuts in pauses shorter than this are discouraged
PLAIN_LENGTH = os.environ.get("PLAIN_LENGTH") == "1"         # count characters only (no extra for spelled letters)


def spoken_length(text):
    """Roughly how long a sentence takes, in characters' worth. Letters spelled
    out one by one ("L L E T Y") and trailing dots take longer than they look."""
    spelled = re.findall(r"(?:\b[A-Z]\b ?){3,}", text)
    extra = sum(len(re.findall(r"[A-Z]", s)) * 5 for s in spelled)
    extra += text.count("…") * 6 + text.count(":") * 3
    return len(text) if PLAIN_LENGTH else len(text) + extra


def align(cands, chars, total):
    """Choose len(chars)-1 pauses so each clip's length fits its sentence (dynamic programming)."""
    import math
    n, m = len(chars), len(cands)
    mids = [(a + b) / 2 for a, b in cands]
    gaps = [b - a for a, b in cands]
    rate = (total - 0.7 * (n - 1)) / sum(chars)  # seconds per character, first guess
    for _ in range(2):
        INF = float("inf")
        # best[i][j]: cost of placing the cut after sentence i at pause j
        best = [[INF] * m for _ in range(n - 1)]
        back = [[-1] * m for _ in range(n - 1)]
        def clip_cost(i, start, end, g0, g1):
            speech = (end - start) - g0 / 2 - g1 / 2
            want = 0.25 + rate * chars[i]
            return math.log(max(speech, 0.05) / want) ** 2
        def gap_cost(g):  # a cut in a short pause is unlikely
            return max(0.0, SHORT_PAUSE - g) * 6
        for j in range(m):
            best[0][j] = clip_cost(0, 0.0, mids[j], 0, gaps[j]) + gap_cost(gaps[j])
        for i in range(1, n - 1):
            want_pos = sum(chars[: i + 1]) / sum(chars) * total
            for j in range(i, m - (n - 2 - i)):
                if abs(mids[j] - want_pos) > 40: continue
                bj, bk = INF, -1
                for k in range(i - 1, j):
                    if best[i - 1][k] == INF: continue
                    c = best[i - 1][k] + clip_cost(i, mids[k], mids[j], gaps[k], gaps[j])
                    if c < bj: bj, bk = c, k
                if bk >= 0:
                    best[i][j] = bj + gap_cost(gaps[j])
                    back[i][j] = bk
        end_cost = [best[n - 2][j] + clip_cost(n - 1, mids[j], total, gaps[j], 0) for j in range(m)]
        j = min(range(m), key=lambda x: end_cost[x])
        total_cost = end_cost[j]
        picks = [j]
        for i in range(n - 2, 0, -1):
            j = back[i][j]
            picks.append(j)
        picks.reverse()
        chosen = [cands[p] for p in picks]
        speech = total - sum(b - a for a, b in chosen)
        rate = (speech - 0.25 * n) / sum(chars)
    return chosen, total_cost


def main(mp3, batch_json):
    lines = json.load(open(os.path.join(HERE, "lines.json")))
    idx = json.load(open(batch_json))
    total = duration(mp3)
    need = len(idx) - 1
    # The pauses between sentences overlap in length with some pauses inside them,
    # so pick the cut points by alignment: of all pauses, choose the ones that make
    # each clip as long as its sentence ought to be, preferring the longer pauses.
    cands = [(a, b) for a, b in silences(mp3, 0.22) if a > 0.05 and b < total - 0.05]
    if len(cands) < need:
        sys.exit(f"FAILED {mp3}: only {len(cands)} pauses for {need} cuts")
    chars = [spoken_length(lines[i]["voice"]) for i in idx]
    s, cost = align(cands, chars, total)
    gap = round(cost / len(idx), 3)
    os.makedirs(OUT, exist_ok=True)
    bounds = [0.0] + [(a + b) / 2 for a, b in s] + [total]
    report = []
    for n, i in enumerate(idx):
        text = lines[i]["text"]
        start, end = bounds[n], bounds[n + 1]
        dest = os.path.join(OUT, clip_name(text))
        # Trim the silence at both ends, keep a short natural lead-in and tail, then save small: mono, 24 kHz, 40 kbps.
        filt = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,"
                "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,"
                "adelay=60:all=1,apad=pad_dur=0.1")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{start:.3f}", "-to", f"{end:.3f}", "-i", mp3, "-af", filt,
                        "-ac", "1", "-ar", "24000", "-b:a", "40k", dest], check=True)
        d = duration(dest)
        cps = len(lines[i]["voice"]) / max(d, 0.1)
        report.append((round(d, 2), round(cps, 1), text[:60]))
    odd = [r for r in report if r[1] < 6 or r[1] > 24]
    print(f"OK {os.path.basename(mp3)}: {len(idx)} clips, {sum(r[0] for r in report):.0f}s, fit {gap} (lower is better)")
    for r in odd:
        print("  check speed:", r)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
