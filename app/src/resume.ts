// Remembers which built-in guide someone was in the middle of, and which step,
// so if they wander off (or the phone closes the app) they can carry on.
// Kept on the phone only, and forgotten after 12 hours or when the guide ends.
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "ask-mavis/resume";
const KEEP_MS = 12 * 60 * 60 * 1000;

export type Resume = { guideId: string; index: number; at: number };

export async function loadResume(): Promise<Resume | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const r = JSON.parse(raw) as Resume;
    return Date.now() - r.at < KEEP_MS ? r : null;
  } catch {
    return null;
  }
}

export function saveResume(guideId: string, index: number) {
  AsyncStorage.setItem(KEY, JSON.stringify({ guideId, index, at: Date.now() })).catch(() => {});
}

export function clearResume() {
  AsyncStorage.removeItem(KEY).catch(() => {});
}
