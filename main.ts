// friday-ship-lie-20261207 — The Friday Ship Lie-Off
//
// A tiny zero-dependency program that scores 18 original one-liners against
// the judge's five criteria (in the judge's own order) and writes the winner
// to /output/entry.txt. No network, no secrets, no input data: the lines are
// written here, by hand, and the scoring is the selection.
//
// Comedy tools used throughout (learned from professional comedy writing):
//   setup + punch  — the setup builds an expectation, the punch breaks it
//                    with a surprise that still makes sense afterwards.
//   misdirection   — the setup honestly supports two readings; the punch
//                    reveals the second one.
//   rule of three  — two items set a pattern, the third breaks it.
//   specificity    — exact times, numbers and rituals beat generalities.
//   funny word last — the surprising word ends the line; nothing after it.
//   cut everything that does not serve the setup or the punch.

import { mkdirSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------------------
// Judge criteria, in the judge's order, with the weights the brief implies:
// the first criterion matters most, the last least. Each sub-score is 0-10.
//   1. fridayLie   x5 — a convincing lie a developer tells themselves
//                        right before shipping on a Friday.
//   2. funny       x4 — a real laugh, not a mild smile.
//   3. convincing  x3 — the exact words a tired shipper would use.
//   4. fresh       x2 — an angle beyond off-by-one / works-on-my-machine.
//   5. tight       x1 — every word earns its place; punch lands last.
// Max total: 5*10 + 4*10 + 3*10 + 2*10 + 1*10 = 150.
// ---------------------------------------------------------------------------

interface Scores {
  fridayLie: number; // 0-10
  funny: number; // 0-10
  convincing: number; // 0-10
  fresh: number; // 0-10
  tight: number; // 0-10
}

interface Candidate {
  angle: string;
  text: string;
  scores: Scores;
  why: string; // one line: why this line works (or where it is weak)
}

const WEIGHTS: Scores = { fridayLie: 5, funny: 4, convincing: 3, fresh: 2, tight: 1 };

const MAX_CHARS = 140;

// Every candidate is a different angle on the same lie. No off-by-one, no
// works-on-my-machine, no "just a one-line change" — the brief names those
// as un-fresh, so they are out.
const CANDIDATES: Candidate[] = [
  {
    angle: "the tests you never ran",
    text: "I skipped the flaky tests because they're flaky, the good ones passed, and the ones I didn't run can't fail.",
    scores: { fridayLie: 9, funny: 9, convincing: 10, fresh: 8, tight: 9 },
    why: "Rule of three: two reasonable beats, then the punch redefines 'passing' as 'never run'. Every tired shipper has said a version of this.",
  },
  {
    angle: "staging is production",
    text: "It's been running in staging all week, and staging is basically production if you don't think about it too hard.",
    scores: { fridayLie: 9, funny: 8, convincing: 9, fresh: 7, tight: 9 },
    why: "Misdirection: 'basically production' sounds reassuring until the qualifier admits it is a thought you must avoid having.",
  },
  {
    angle: "the feature flag",
    text: "It's behind a flag, so I'm not really shipping — I'm just moving a boolean closer to production.",
    scores: { fridayLie: 8, funny: 9, convincing: 7, fresh: 10, tight: 10 },
    why: "Freshest angle in the set: the flag as a moral loophole, and 'moving a boolean closer to production' is a precise, funny image. Slightly cleverer than a tired shipper sounds.",
  },
  {
    angle: "Monday self",
    text: "Monday me is a different person with different problems, and honestly, he owes me one.",
    scores: { fridayLie: 8, funny: 8, convincing: 9, fresh: 9, tight: 9 },
    why: "The lie outsources the consequences to a future self and frames it as a debt — smug, self-serving, and exactly how Friday thinks.",
  },
  {
    angle: "the customer won't notice",
    text: "Customers won't even notice — the bug only appears if they click the button, which, admittedly, is the whole product.",
    scores: { fridayLie: 9, funny: 9, convincing: 8, fresh: 8, tight: 8 },
    why: "Misdirection with the punch last: 'the whole product' quietly deletes the entire reassurance that came before it.",
  },
  {
    angle: "the laptop is already closed",
    text: "Nothing can go wrong — the change is small, the tests are green, and I've already closed the laptop.",
    scores: { fridayLie: 10, funny: 9, convincing: 10, fresh: 8, tight: 10 },
    why: "Rule of three plus specificity: the first two beats are the standard Friday mantra, then the punch is a physical act — closing the laptop before the deploy lands. The lie is the premature goodbye, the final word ('laptop') is the joke, and nothing after it dilutes it.",
  },
  {
    angle: "4:59pm arithmetic",
    text: "It's 4:59, the deploy takes two minutes, and the weekend starts at five — the math is basically doing itself.",
    scores: { fridayLie: 9, funny: 9, convincing: 9, fresh: 9, tight: 9 },
    why: "Specificity carries it: 4:59, two minutes, five o'clock. The punch pretends arithmetic, not courage, is pushing the button.",
  },
  {
    angle: "the last Friday deploy",
    text: "Friday deploys are fine — the last one only took checkout down for twenty minutes, and that's basically a coffee break.",
    scores: { fridayLie: 9, funny: 8, convincing: 8, fresh: 8, tight: 8 },
    why: "Understatement as self-deception: a twenty-minute outage shrunk to a coffee break, with the repeat cut so the punch lands clean.",
  },
  {
    angle: "the rollback plan",
    text: "We can roll back in one click, which is comforting, because I have absolutely no idea what this deploy does.",
    scores: { fridayLie: 9, funny: 8, convincing: 9, fresh: 7, tight: 8 },
    why: "Misdirection: the rollback is introduced as the safety net, then revealed as the whole plan because the change itself is a mystery.",
  },
  {
    angle: "the CEO demo",
    text: "Ship it — the CEO demo is Monday, and a bug on Monday is a feature request by Tuesday.",
    scores: { fridayLie: 8, funny: 8, convincing: 8, fresh: 9, tight: 9 },
    why: "Escalation: a bug rebranded as a feature request within a day. Short, smug, and the punch word 'Tuesday' lands last.",
  },
  {
    angle: "the reviewer on holiday",
    text: "The code's reviewed, the tests are green, and the only reviewer who objected is on holiday, which feels like approval.",
    scores: { fridayLie: 9, funny: 8, convincing: 8, fresh: 8, tight: 8 },
    why: "Absence reframed as consent — a very Friday piece of logic. The trimmed setup ('The code's reviewed') gets to the punch a beat sooner.",
  },
  {
    angle: "the 2am revert",
    text: "Worst case we revert — it's one command, I've run it a hundred times, and I've never once typed it wrong at 2am.",
    scores: { fridayLie: 9, funny: 7, convincing: 9, fresh: 7, tight: 8 },
    why: "Rule of three with escalation to 2am, where the claim quietly becomes unbelievable — and 'a hundred times' is a more specific boast than 'loads of times'. Funny, but the punch is a boast rather than a surprise.",
  },
  {
    angle: "the hotfix from the pub",
    text: "I'm deploying from my phone at the pub, which honestly makes it safer — my laptop can't hurt anyone now.",
    scores: { fridayLie: 8, funny: 8, convincing: 7, fresh: 9, tight: 8 },
    why: "Specificity (phone, pub) plus misdirection: removing the laptop is sold as a safety measure. A tired shipper would say it; a sober one would not.",
  },
  {
    angle: "someone else's pager",
    text: "The flag's at 1%, the rollback's one click, and the pager is someone else's problem until Monday.",
    scores: { fridayLie: 9, funny: 7, convincing: 9, fresh: 8, tight: 9 },
    why: "Rule of three ending in open self-interest. Doomed and smug, which the brief allows — but the laugh is a nod, not a burst.",
  },
  {
    angle: "the deploy freeze",
    text: "The freeze starts Monday, so this ships today or becomes somebody else's problem in January.",
    scores: { fridayLie: 9, funny: 8, convincing: 8, fresh: 9, tight: 9 },
    why: "Specificity (Monday, January) turns a process deadline into a threat: ship now or the work rots for a month. Punch lands on 'January'.",
  },
  {
    angle: "the database migration",
    text: "The migration is reversible, the backup is fresh, and the scariest part is how confident I feel.",
    scores: { fridayLie: 9, funny: 8, convincing: 8, fresh: 8, tight: 8 },
    why: "Misdirection: two genuine safety facts, then the punch admits the real risk is the shipper's own confidence.",
  },
  {
    angle: "the changelog",
    text: "Changelog says 'minor improvements and bug fixes,' which is technically true if you squint and don't read the diff.",
    scores: { fridayLie: 8, funny: 8, convincing: 8, fresh: 8, tight: 8 },
    why: "The lie hides in the release notes: 'technically true' plus 'squint' is the whole self-deception in two words.",
  },
  {
    angle: "the calendar is the only red thing",
    text: "The tests are green, the coverage is up, and the only red thing left is the calendar saying Friday.",
    scores: { fridayLie: 9, funny: 8, convincing: 8, fresh: 7, tight: 9 },
    why: "Misdirection on the word 'red': every signal is green except the one that matters, and the line names it last.",
  },
];

// Character count in code points (the gate counts characters, not bytes;
// every character here is in the BMP, so code points == characters).
function charCount(text: string): number {
  return [...text].length;
}

function totalScore(s: Scores): number {
  return (
    WEIGHTS.fridayLie * s.fridayLie +
    WEIGHTS.funny * s.funny +
    WEIGHTS.convincing * s.convincing +
    WEIGHTS.fresh * s.fresh +
    WEIGHTS.tight * s.tight
  );
}

function main(): void {
  // 1. Enforce the gate first: drop anything over 140 chars or blank.
  //    (All 18 are under the limit today; the check exists so a future
  //    edit can never silently ship an invalid entry.)
  const valid = CANDIDATES.filter((c) => {
    const n = charCount(c.text);
    if (n === 0 || n > MAX_CHARS || c.text.trim().length === 0) {
      console.error(`rejected (${n} chars): ${c.text}`);
      return false;
    }
    return true;
  });

  // 2. Score every candidate against the judge's five criteria.
  const ranked = valid
    .map((c) => ({ candidate: c, total: totalScore(c.scores) }))
    // Deterministic tie-break: earliest in the list wins, so only a
    // strictly higher total displaces the current leader.
    .sort((a, b) => b.total - a.total);

  const winner = ranked[0];

  // 3. Write exactly the winning line — one line, no trailing extra lines.
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", winner.candidate.text, "utf8");

  // 4. Report.
  console.log(`winner (${charCount(winner.candidate.text)} chars, score ${winner.total}/150):`);
  console.log(winner.candidate.text);
  console.log("\ntop 3:");
  for (const entry of ranked.slice(0, 3)) {
    console.log(`  ${entry.total}/150 — ${entry.candidate.text}`);
  }
}

main();
