// Collects every sentence Mavis can say from the app's own built-in content,
// one entry per distinct sentence, into scripts/voice/lines.json.
// Run from app/: npx tsx scripts/voice/collect.ts
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ALL_GUIDES } from "../../src/offlineGuides";
import { TRIAGES } from "../../src/triage";
import { ALL_QUESTIONS, CHEERS, KIND, KIND_WORDS } from "../../src/dailyQuiz";
import { SIGNS } from "../../src/scamCheck";
import { useCoach } from "../../src/practiceCoach";
import type { Category, Item, Line, Stage } from "../../src/PracticeKiosk";
import {
  forVoice,
  guideLine,
  LEAVE_QUESTION,
  NUDGE_LINE,
  SCAM_INTRO,
  SPEED_SAMPLE,
  splitSentences,
  teaserScoreLine,
  triageLine,
  VOICE_SAMPLE,
} from "../../src/voiceLines";

const here = path.dirname(new URL(import.meta.url).pathname);
const sentences = new Map<string, string>(); // sentence -> where it first came from
const add = (line: string, from: string) => {
  for (const s of splitSentences(line)) if (forVoice(s) && !sentences.has(s)) sentences.set(s, from);
};

// Guides: the opening, each step, "Did that fix it?"
for (const g of ALL_GUIDES) for (let i = -1; i <= g.steps.length; i++) add(guideLine(g, i), `guide ${g.id}`);

// "Which one do you mean?"
for (const t of TRIAGES) add(triageLine(t.id, t.question), `triage ${t.id}`);
add(triageLine("choices", ""), "triage choices");

// Brain teaser: the question, every way of answering, and the score.
for (const q of ALL_QUESTIONS()) {
  add(`${KIND[q.kind].label}. ${q.question}`, "teaser question");
  for (const lead of [...CHEERS, ...KIND_WORDS]) add(`${lead} ${q.explain}`, "teaser answer");
}
for (let got = 0; got <= 3; got++) for (let streak = 1; streak <= 30; streak++) add(teaserScoreLine(got, streak), "teaser score");

// Scam check: the headlines and every reason it can give.
for (const h of ["This looks like a scam", "Be careful: this has warning signs", "I can't see the usual warning signs"]) add(`${h}.`, "scam headline");
for (const s of SIGNS) add(s.reason, "scam reason");
add("That doesn't mean it's definitely safe. Scams change all the time.", "scam low");
add("If it's from someone you know, check with them another way, like ringing their usual number.", "scam low");
add(SCAM_INTRO, "scam intro");

// Settings samples.
add(SPEED_SAMPLE, "settings");
add(VOICE_SAMPLE, "settings");
add(NUDGE_LINE, "guide nudge");
add(LEAVE_QUESTION, "guide leave");

// Practice ordering coach: run it for every situation.
const src = readFileSync(path.join(here, "../../src/PracticeKiosk.tsx"), "utf8");
const menu: Item[] = [...src.matchAll(/id: "([^"]+)",\s*name: "([^"]+)",[\s\S]*?category: "([^"]+)"/g)].map(
  (m) => ({ id: m[1], name: m[2], category: m[3] }) as unknown as Item,
);
const cats: Category[] = ["Burgers", "Chicken", "Sides", "Drinks", "Desserts"];
const line = (item: Item): Line => ({ key: item.id, item, meal: false, qty: 1 });
const burger = menu.find((i) => i.id === "cheeseburger")!;
const tea = menu.find((i) => i.id === "tea")!;
const stages: Stage[] = ["attract", "where", "menu", "review", "payChoice", "card", "done", "counter"];
const baskets: Line[][] = [[], [line(burger)], [line(burger), line(tea)], ...menu.filter((i) => i !== burger && i !== tea).map((i) => [line(burger), line(tea), line(i)])];
for (const stage of stages)
  for (const lines of baskets)
    for (const category of cats)
      for (const ask of [null, ...menu])
        for (const eatIn of [true, false, null]) add(useCoach(stage, lines, category, ask, eatIn).text, "practice");

const list = [...sentences].map(([text, from]) => ({ text, voice: forVoice(text), from }));
const bytes = list.reduce((n, l) => n + Buffer.byteLength(l.voice), 0);
writeFileSync(path.join(here, "lines.json"), JSON.stringify(list, null, 1));
console.log(`${list.length} sentences, ${bytes} characters to record (menu items found: ${menu.length})`);
