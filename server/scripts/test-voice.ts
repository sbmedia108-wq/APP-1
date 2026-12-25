// Checks the voice code without calling Fish Audio: a stand-in answers instead.
// Run: npx tsx scripts/test-voice.ts
import assert from "node:assert/strict";
import { mkdtemp, readdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

process.env.VOICE_CACHE_DIR = await mkdtemp(path.join(os.tmpdir(), "voice-test-"));
process.env.VOICE_NEW_CLIPS_PER_HOUR = "3";
process.env.FISH_API_KEY = "test-key";
const v = await import("../src/voice.js");

const calls: { url: string; init: RequestInit }[] = [];
const fakeMp3 = Buffer.alloc(4000, 7);
const fake = (status = 200) =>
  (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(status === 200 ? fakeMp3 : "no credit", { status });
  }) as unknown as typeof fetch;

// 1. A new line goes to Fish Audio with the right request, and is saved.
const a = await v.getSpeech("  Press the   button with a little house.  ", "normal", "1.1.1.1", fake());
assert.equal(a.cached, false);
assert.equal(a.audio.length, 4000);
assert.equal(calls.length, 1);
assert.equal(calls[0].url, "https://api.fish.audio/v1/tts");
const h = calls[0].init.headers as Record<string, string>;
assert.equal(h.Authorization, "Bearer test-key");
assert.equal(h.model, "s3-pro");
const body = JSON.parse(String(calls[0].init.body));
assert.equal(body.text, "Press the button with a little house.");
assert.equal(body.reference_id, "41db1fc3c3624332bec9997ff3d3d353");
assert.equal(body.format, "mp3");
assert.equal(body.prosody.speed, 0.95);

// 2. The same words again come from disk: no second call, even with extra spaces.
const b = await v.getSpeech("Press the button with a little house.", "normal", "1.1.1.1", fake());
assert.equal(b.cached, true);
assert.equal(calls.length, 1);

// 3. Slower speed is a different clip.
await v.getSpeech("Press the button with a little house.", "slow", "1.1.1.1", fake());
assert.equal(JSON.parse(String(calls[1].init.body)).prosody.speed, 0.8);

// 4. Two people asking for the same new line at once share one call.
const before = calls.length;
await Promise.all([v.getSpeech("Shared line.", "normal", "2.2.2.2", fake()), v.getSpeech("Shared line.", "normal", "3.3.3.3", fake())]);
assert.equal(calls.length, before + 1);

// 5. Out of credit (402) is reported as "voice unavailable", so the app falls back.
await assert.rejects(v.getSpeech("Out of credit line.", "normal", "4.4.4.4", fake(402)), v.VoiceUnavailableError);

// 6. One address can only ask for so many new clips an hour; saved clips stay free.
await v.getSpeech("New one.", "normal", "5.5.5.5", fake());
await v.getSpeech("New two.", "normal", "5.5.5.5", fake());
await v.getSpeech("New three.", "normal", "5.5.5.5", fake());
await assert.rejects(v.getSpeech("New four.", "normal", "5.5.5.5", fake()), v.VoiceRateLimitError);
assert.equal((await v.getSpeech("New one.", "normal", "5.5.5.5", fake())).cached, true);

// 7. Very long text is cut to the limit.
await v.getSpeech("a ".repeat(1000), "normal", "6.6.6.6", fake());
assert.equal(JSON.parse(String(calls.at(-1)!.init.body)).text.length, v.MAX_SPEECH_CHARS);

// 8. No half-written files are left behind.
const files = await readdir(process.env.VOICE_CACHE_DIR!);
assert.ok(files.every((f) => f.endsWith(".mp3")), files.join(","));

// 9. Without a key, the voice is off.
delete process.env.FISH_API_KEY;
assert.equal(v.voiceAvailable(), false);
await assert.rejects(v.getSpeech("Brand new line.", "normal", "7.7.7.7", fake()), v.VoiceUnavailableError);

console.log("voice tests passed:", calls.length, "pretend Fish Audio calls,", files.length, "clips saved");
