// Mavis's voice: turns a line of text into speech with Fish Audio.
//
// The Fish Audio API key lives here on the server, never in the phone app.
// Every clip is saved to disk the first time it's made, keyed by the exact
// words, voice and speed, so a built-in guide step is only ever paid for once.
//
// Settings (environment variables):
//   FISH_API_KEY     required to switch the voice on. Without it /api/speak
//                    answers 503 and the app uses the phone's own voice.
//   FISH_VOICE_ID    a Fish Audio voice id. Default: Maeve, Fish Audio's own
//                    warm British voice (the one in the TikToks).
//   FISH_MODEL       Fish Audio speech model. Default: s3-pro.
//   VOICE_CACHE_DIR  where clips are kept. Default: .voice-cache next to package.json.
//   VOICE_NEW_CLIPS_PER_HOUR  new (not yet saved) clips one address may ask for
//                    in an hour. Saved clips are always free. Default: 120.

import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export const FISH_VOICE_ID = process.env.FISH_VOICE_ID ?? "41db1fc3c3624332bec9997ff3d3d353";
export const FISH_MODEL = process.env.FISH_MODEL ?? "s3-pro";
const CACHE_DIR = path.resolve(process.env.VOICE_CACHE_DIR ?? ".voice-cache");
const NEW_PER_HOUR = Number(process.env.VOICE_NEW_CLIPS_PER_HOUR ?? 120);

/** The longest line Mavis will read in one go. Guide steps are far shorter. */
export const MAX_SPEECH_CHARS = 600;

export type SpeechSpeed = "normal" | "slow";
// A touch slower than Fish Audio's natural pace, as the phone voice is too.
const PROSODY_SPEED: Record<SpeechSpeed, number> = { normal: 0.95, slow: 0.8 };

export const voiceAvailable = () => !!process.env.FISH_API_KEY;

/** Something the person can't fix by asking again (no key, no credit, bad voice id). */
export class VoiceUnavailableError extends Error {}
/** This address has asked for too many new clips this hour. */
export class VoiceRateLimitError extends Error {}

/** Tidy the words so the same sentence always finds the same saved clip. */
export function cleanSpeechText(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, MAX_SPEECH_CHARS);
}

export function clipKey(text: string, speed: SpeechSpeed): string {
  return createHash("sha256").update([FISH_MODEL, FISH_VOICE_ID, speed, text].join("\n")).digest("hex");
}

// New clips asked for per address in the current hour.
const recent = new Map<string, { hour: number; count: number }>();
function allowNewClip(who: string): boolean {
  const hour = Math.floor(Date.now() / 3_600_000);
  const r = recent.get(who);
  if (!r || r.hour !== hour) {
    if (recent.size > 10_000) recent.clear();
    recent.set(who, { hour, count: 1 });
    return true;
  }
  r.count += 1;
  return r.count <= NEW_PER_HOUR;
}

// Two people asking for the same new clip at once share one Fish Audio call.
const inFlight = new Map<string, Promise<Buffer>>();

/**
 * The spoken clip (MP3) for this text. Comes from the saved clips when it can;
 * otherwise asks Fish Audio, saves the result, and returns it.
 * `fetchImpl` is there so the tests can stand in for Fish Audio.
 */
export async function getSpeech(
  rawText: string,
  speed: SpeechSpeed,
  who: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ audio: Buffer; cached: boolean }> {
  const text = cleanSpeechText(rawText);
  const key = clipKey(text, speed);
  const file = path.join(CACHE_DIR, `${key}.mp3`);

  try {
    return { audio: await readFile(file), cached: true };
  } catch {
    // not saved yet
  }

  const pending = inFlight.get(key);
  if (pending) return { audio: await pending, cached: false };

  if (!voiceAvailable()) throw new VoiceUnavailableError("FISH_API_KEY is not set");
  if (!allowNewClip(who)) throw new VoiceRateLimitError("Too many new clips this hour");

  const job = (async () => {
    const res = await fetchImpl("https://api.fish.audio/v1/tts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.FISH_API_KEY}`,
        "Content-Type": "application/json",
        model: FISH_MODEL,
      },
      body: JSON.stringify({
        text,
        reference_id: FISH_VOICE_ID,
        format: "mp3",
        mp3_bitrate: 64, // plenty for one voice, and quick to download on a weak signal
        normalize: true,
        language: "en",
        latency: "balanced",
        prosody: { speed: PROSODY_SPEED[speed] },
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      const msg = `Fish Audio said ${res.status}: ${detail}`;
      // 401 bad key, 402 out of credit, 403/404/422 voice or model not allowed: asking again won't help.
      if ([401, 402, 403, 404, 422].includes(res.status)) throw new VoiceUnavailableError(msg);
      throw new Error(msg);
    }
    const audio = Buffer.from(await res.arrayBuffer());
    if (audio.length < 200) throw new Error(`Fish Audio sent back only ${audio.length} bytes`);
    await mkdir(CACHE_DIR, { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await writeFile(tmp, audio);
    await rename(tmp, file); // never leave a half-written clip behind
    return audio;
  })();

  inFlight.set(key, job);
  try {
    return { audio: await job, cached: false };
  } finally {
    inFlight.delete(key);
  }
}
