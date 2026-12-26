// How Mavis's recorded voice is cut up. The app and the recording script both
// use these, so a sentence the app wants to say always finds its recording.
//
// Recordings are made one sentence at a time, so "Step 3." or "Did that fix it?"
// is recorded once and reused everywhere.

/** Collapse spaces so the same words always give the same key. */
export function tidy(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

const CLOSERS = new Set(["”", '"', "’", "'", ")"]);

/** Split a line into sentences: after . ! or ? (and any closing quote or bracket) followed by a space. */
export function splitSentences(text: string): string[] {
  const t = tidy(text);
  const out: string[] = [];
  let start = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== "." && t[i] !== "!" && t[i] !== "?") continue;
    let end = i + 1;
    while (end < t.length && CLOSERS.has(t[end])) end++;
    if (end < t.length && t[end] === " ") {
      out.push(t.slice(start, end));
      start = end + 1;
      i = end;
    }
  }
  if (start < t.length) out.push(t.slice(start));
  return out.filter(Boolean);
}

/** What the voice is actually given: on-screen symbols turned into words or dropped (a voice reads them oddly). */
const SPOKEN: [RegExp, string][] = [
  [/the ⋮ three dots/g, "the three dots"],
  [/⋮ \(three dots\)/g, "the three dots"],
  [/⋮/g, "the three dots"],
  [/three lines ☰/g, "three lines"],
  [/the ☰ menu/g, "the menu"],
  [/☰/g, "the three lines"],
  [/ ?\|\|\|/g, ""],
  [/\ban ✕/g, "a cross"],
  [/✕/g, "cross"],
  [/tick ✓/g, "tick"],
  [/✓/g, "the tick"],
  [/the ⓘ/g, "the little i"],
  [/−/g, "minus"],
  [/“\?123”/g, "“question mark one two three”"],
  [/“!#1”/g, "“exclamation mark hash one”"],
  [/@ \?/g, "at, question mark,"],
  [/[☆➤↻⇧⌫ⓘ]/g, ""],
];

export function forVoice(sentence: string): string {
  let t = sentence.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "");
  for (const [re, to] of SPOKEN) t = t.replace(re, to);
  return tidy(t)
    .replace(/\ba (?=[aeiou])/gi, (m) => (m[0] === "A" ? "An " : "an "))
    .replace(/\s+([.,:;!?)])/g, "$1")
    .replace(/\(\s+/g, "(");
}

/* ---------- The lines Mavis says, built in one place ---------- */
import type { Guide } from "./types";

/** A guide's screen: index -1 is the start, then each step, then "Did that fix it?". */
export function guideLine(guide: Guide, index: number): string {
  const total = guide.steps.length;
  const step = index >= 0 && index < total ? guide.steps[index] : null;
  if (!guide.understood) return guide.clarifyingQuestion;
  if (index === -1)
    return `${guide.reassurance} ${guide.safetyWarning ? `Important: ${guide.safetyWarning}` : ""} There are ${total} steps.`;
  return step ? `Step ${index + 1}. ${step.instruction}` : "Did that fix it?";
}

/** The "which one do you mean?" question. */
export function triageLine(id: string, question: string): string {
  const intro = id === "choices" ? "I want to be sure I've got this right." : "No problem, let's sort it out.";
  return `${intro} ${question} Touch the one that matches.`;
}

/** The brain teaser's score at the end. */
export function teaserScoreLine(got: number, streak: number): string {
  return `You got ${got} out of 3. ${streak > 1 ? `That's ${streak} days in a row!` : "Come back tomorrow for three new ones."}`;
}

export const SCAM_INTRO =
  "Is this a scam? Tell me what the message or phone call said, and I'll check it for warning signs.";
export const SPEED_SAMPLE = "This is how fast I'll read the steps to you.";
export const VOICE_SAMPLE = "Hello, this is the voice I'll use to read the steps to you.";
/** Said once if someone has been on the same step for a while. */
export const NUDGE_LINE = "Take your time. When you've done that, touch the green button at the bottom.";
/** Asked before leaving a guide part-way through. */
export const LEAVE_QUESTION = "Do you want to stop this and go back to the start?";
