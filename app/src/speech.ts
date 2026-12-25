// Reading aloud, in one place, so the voice and "Reading speed" settings apply everywhere.
//
// Mavis's own voice comes from the Ask Mavis server (Fish Audio, made once per
// sentence and kept). If there's no server, no signal, or the voice is off,
// the phone's built-in voice reads it instead, so nobody is ever left in silence.
import { createAudioPlayer, type AudioPlayer } from "expo-audio";
import * as Speech from "expo-speech";

export type SpeechSpeed = "normal" | "slow";
export type VoiceChoice = "mavis" | "phone";

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");

let speed: SpeechSpeed = "normal";
let choice: VoiceChoice = "mavis";
let player: AudioPlayer | null = null;
let turn = 0; // each speak() gets a number; anything from an older turn is ignored
let mavisDownUntil = 0; // after a failure, use the phone's voice for a while instead of waiting each time

/** How long to wait for Mavis's voice to start before the phone's voice takes over. */
const START_TIMEOUT_MS = 3500;
const BACK_OFF_MS = 5 * 60_000;

export function setSpeechSpeed(s: SpeechSpeed) {
  speed = s;
}

export function setVoiceChoice(v: VoiceChoice) {
  choice = v;
}

/** True when Mavis's own voice can be used at all (a server is set up). */
export const MAVIS_VOICE_AVAILABLE = !!API_URL;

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

export function speak(text: string) {
  stopSpeaking();
  if (!text) return;
  const mine = ++turn;

  if (!API_URL || choice === "phone" || Date.now() < mavisDownUntil) {
    phoneVoice(text);
    return;
  }

  let started = false;
  let settled = false;
  // An error (no server, no signal, voice off) means wait a while before trying again.
  // Merely slow (a brand-new line still being made) means use the phone this once only.
  const fallBack = (backOff: boolean) => {
    if (settled || mine !== turn) return;
    settled = true;
    if (backOff) mavisDownUntil = Date.now() + BACK_OFF_MS;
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
        mavisDownUntil = 0;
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

function speakUrl(text: string) {
  return `${API_URL}/api/speak?speed=${speed}&text=${encodeURIComponent(text)}`;
}

/**
 * Ask the server to get these lines ready, one after another, in the background
 * (for example every step of a guide as soon as it opens), so each one starts
 * straight away when it's needed. Lines the server already has cost nothing.
 */
let preparing = 0;
export function prepareSpeech(lines: string[]) {
  if (!API_URL || choice === "phone" || Date.now() < mavisDownUntil) return;
  const mine = ++preparing;
  (async () => {
    for (const line of lines) {
      if (mine !== preparing) return; // a newer guide has opened
      if (!line.trim()) continue;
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
