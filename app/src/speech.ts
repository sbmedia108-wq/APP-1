// Reading aloud, in one place, so the voice and "Reading speed" settings apply everywhere.
//
// Mavis's voice is Maeve, a warm British voice from Fish Audio. It comes from,
// in order:
//   1. Recordings inside the app: every sentence of the built-in help, recorded
//      once. They work with no internet. A line is played from these when every
//      one of its sentences has a recording.
//   2. The Ask Mavis server, for anything else (answers written live), when one
//      is set up and reachable.
//   3. The phone's own voice, so nobody is ever left in silence.
import { createAudioPlayer, type AudioPlayer } from "expo-audio";
import * as Speech from "expo-speech";
import { CLIPS } from "./voiceClips";
import { splitSentences } from "./voiceLines";

export type SpeechSpeed = "normal" | "slow";
export type VoiceChoice = "mavis" | "phone";

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");
const HAS_RECORDINGS = Object.keys(CLIPS).length > 0;

let speed: SpeechSpeed = "normal";
let choice: VoiceChoice = "mavis";
let player: AudioPlayer | null = null;
let turn = 0; // each speak() gets a number; anything from an older turn is ignored
let serverDownUntil = 0; // after a server failure, skip it for a while instead of waiting each time

/** How long to wait for the server's voice to start before the phone's voice takes over. */
const START_TIMEOUT_MS = 3500;
const BACK_OFF_MS = 5 * 60_000;
/** "Slower" plays Maeve's recordings at this rate (pitch kept natural). */
const SLOW_RATE = 0.82;

export function setSpeechSpeed(s: SpeechSpeed) {
  speed = s;
}

export function setVoiceChoice(v: VoiceChoice) {
  choice = v;
}

/** True when Mavis's own voice can be used at all (recordings in the app, or a server). */
export const MAVIS_VOICE_AVAILABLE = HAS_RECORDINGS || !!API_URL;

function phoneVoice(text: string) {
  Speech.speak(text, { rate: speed === "slow" ? 0.7 : 0.9 });
}

function releasePlayer() {
  if (!player) return;
  const p = player;
  player = null;
  try {
    p.pause();
    p.remove();
  } catch {
    // already gone
  }
}

/** The recordings for every sentence of this line, or null if any sentence has none. */
function recordingsFor(text: string): number[] | null {
  const sentences = splitSentences(text);
  const clips = sentences.map((s) => CLIPS[s]);
  return clips.length && clips.every((c) => c !== undefined) ? clips : null;
}

/** Play recordings one after another; the phone reads the rest if a recording won't play. */
function playRecordings(clips: number[], text: string, mine: number) {
  const sentences = splitSentences(text);
  const playFrom = (n: number) => {
    if (mine !== turn) return;
    if (n >= clips.length) return releasePlayer();
    releasePlayer();
    let done = false;
    try {
      const p = createAudioPlayer(clips[n]);
      player = p;
      if (speed === "slow") p.setPlaybackRate(SLOW_RATE);
      p.addListener("playbackStatusUpdate", (s) => {
        if (mine !== turn || done) return;
        if (s.error) {
          done = true;
          releasePlayer();
          return phoneVoice(sentences.slice(n).join(" "));
        }
        if (s.didJustFinish) {
          done = true;
          playFrom(n + 1);
        }
      });
      p.play();
    } catch {
      phoneVoice(sentences.slice(n).join(" "));
    }
  };
  playFrom(0);
}

function speakUrl(text: string) {
  return `${API_URL}/api/speak?speed=${speed}&text=${encodeURIComponent(text)}`;
}

export function speak(text: string) {
  stopSpeaking();
  if (!text) return;
  const mine = ++turn;

  if (choice === "phone") return phoneVoice(text);

  const clips = recordingsFor(text);
  if (clips) return playRecordings(clips, text, mine);

  if (!API_URL || Date.now() < serverDownUntil) return phoneVoice(text);

  let started = false;
  let settled = false;
  // An error (no server, no signal, voice off) means wait a while before trying again.
  // Merely slow (a brand-new line still being made) means use the phone this once only.
  const fallBack = (backOff: boolean) => {
    if (settled || mine !== turn) return;
    settled = true;
    if (backOff) serverDownUntil = Date.now() + BACK_OFF_MS;
    releasePlayer();
    phoneVoice(text);
  };

  try {
    const p = createAudioPlayer({ uri: speakUrl(text) });
    player = p;
    p.addListener("playbackStatusUpdate", (s) => {
      if (mine !== turn || settled) return;
      if (s.error) return fallBack(true);
      if (s.isLoaded && !started) {
        started = true;
        settled = true;
        serverDownUntil = 0;
        p.play();
      }
      if (s.didJustFinish) releasePlayer();
    });
    setTimeout(() => {
      if (!started) fallBack(false);
    }, START_TIMEOUT_MS);
  } catch {
    fallBack(true);
  }
}

/**
 * Ask the server to get these lines ready in the background (for example every
 * step of a guide as soon as it opens), so each starts straight away. Lines
 * already recorded inside the app are skipped.
 */
let preparing = 0;
export function prepareSpeech(lines: string[]) {
  if (!API_URL || choice === "phone" || Date.now() < serverDownUntil) return;
  const todo = lines.filter((l) => l.trim() && !recordingsFor(l));
  if (!todo.length) return;
  const mine = ++preparing;
  (async () => {
    for (const line of todo) {
      if (mine !== preparing) return; // a newer guide has opened
      try {
        const res = await fetch(speakUrl(line));
        if (!res.ok) return; // voice off or busy: stop, the phone's voice will do
        await res.arrayBuffer();
      } catch {
        return; // no signal
      }
    }
  })();
}

export function stopSpeaking() {
  turn++;
  releasePlayer();
  Speech.stop();
}
