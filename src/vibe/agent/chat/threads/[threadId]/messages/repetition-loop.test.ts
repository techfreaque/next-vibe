import { describe, expect, it } from "bun:test";

import {
  collapseRepetitionLoops,
  findTrailingRepetitionLoop,
  trailingUnitRun,
} from "./repetition-loop";

const intro = "The rename is not needed in the visible answer. ";

/** The salad from support ticket T-213 (GLM 5.3 Uncensored, 2026-12-23). */
const SALAD = `GeminiGemini
GeometricProportions Proportionality
Ratio Ratio RatiosRationale
Rational RationaleReasonReasoning Reasoning
Reasons Reasons Causes
CausesCausesCauses Effects Effects
EffectsEffects influence Influences
influencesInfluencesImpact
ImpactImpactEffects Affects Affect effects
affects AffectAffect EffectsFX FXStudiesStudy
StudyStudies AnnualAnnual yearlyCycle
CycleCycles CyclesCycles Cyclical cyclicalk
SeasonalSeasons SeasonsSeasons occasion
occasionsOccasionsEventsEvent Event
EventsOccurrence OccurrenceOccurrences
Trend Trends TrendsTrendFashion Fashion
FashionStyles Styles StyleStylesMode
ModeModes Modal ModalModalityModality
Modality MoodMoods Moods Moods Hum
HumHumor HumorHu HumeSaturday
Saturday Saturday Weekendweekend`;

describe("findTrailingRepetitionLoop word salad", () => {
  it("cuts an unpunctuated word salad back to the last real sentence", () => {
    const answer = "The wiring is done. Next I check the SPI pins.";
    const content = `${answer}\n\n${SALAD}`;
    const loop = findTrailingRepetitionLoop(content, "continue");
    expect(loop?.kind).toBe("wordSalad");
    expect(content.slice(0, loop?.keepLength)).toBe(answer);
  });

  it("catches a salad that streams in as one long line", () => {
    const content = `Done.\n${SALAD.replace(/\n/g, " ")}`;
    expect(findTrailingRepetitionLoop(content, "")?.kind).toBe("wordSalad");
  });

  it("leaves prose, short word lists and code alone", () => {
    const prose =
      "The model explains the ratio and the rationale behind each cycle of the seasonal trend without any punctuation at all in this very long run of ordinary words that keeps going and going for a while ".repeat(
        6,
      );
    expect(findTrailingRepetitionLoop(prose, "")).toBeNull();
    expect(
      findTrailingRepetitionLoop(`Done.\n${SALAD.slice(0, 200)}`, ""),
    ).toBeNull();
    expect(
      findTrailingRepetitionLoop(`\`\`\`\n${SALAD}`, ""),
    ).toBeNull();
  });
});

describe("findTrailingRepetitionLoop", () => {
  it("cuts a looping phrase back to one occurrence (prod 2026-12-06)", () => {
    const content = `<think>plan</think>${intro}${"Done. ".repeat(60)}`;
    const loop = findTrailingRepetitionLoop(content, "Next picture please");
    expect(loop).not.toBeNull();
    expect(content.slice(0, loop?.keepLength)).toBe(
      `<think>plan</think>${intro}Done. `,
    );
    expect(loop?.repeats).toBe(60);
  });

  it("waits until the run is long enough", () => {
    expect(
      findTrailingRepetitionLoop(`${intro}${"Done. ".repeat(20)}`, ""),
    ).toBeNull();
  });

  it("leaves data, code and requested repetition alone", () => {
    expect(
      findTrailingRepetitionLoop(`\`\`\`\n${"0xff, ".repeat(80)}`, ""),
    ).toBeNull();
    expect(findTrailingRepetitionLoop("QUJD".repeat(100), "")).toBeNull();
    expect(
      findTrailingRepetitionLoop(`${"| a | b |\n".repeat(40)}`, ""),
    ).toBeNull();
    expect(
      findTrailingRepetitionLoop(
        "I love you. ".repeat(50),
        "Write 'I love you' 50 times",
      ),
    ).toBeNull();
  });
});

describe("collapseRepetitionLoops", () => {
  it("collapses a stored loop and keeps the real text", () => {
    const text = `${intro}${"Done. ".repeat(4173)}`;
    expect(collapseRepetitionLoops(text)).toBe(`${intro}Done. `);
  });

  it("keeps short repeats and code blocks untouched", () => {
    const short = `Yes. ${"Ha ha ".repeat(5)}`;
    expect(collapseRepetitionLoops(short)).toBe(short);
    const code = `x\n\`\`\`\n${"Done. ".repeat(80)}\n\`\`\`\n`;
    expect(collapseRepetitionLoops(code)).toBe(code);
  });
});

// Prod 2026-12-06 (GLM 5.3 Flash Uncensored): a rule plus a 184-char image
// link line, 70 times, then cut mid-line. The phrase check (units up to 40
// chars) never fired on it.
const linkLine =
  "**[Portrait v2: soft light, window seat](https://unbottled.ai/api/en-GLOBAL/agent/chat/files/1ef47656-419b-4440-883d-985208b0a15a/b8a10b59-7d19-4005-a7a1-2b7a1c4a0952.png)**";
const linkBlock = `\n\n---\n\n${linkLine}`;
const answer = "Here is the new portrait.\n\nIt keeps the face and the light.";

describe("line-block loops", () => {
  it("cuts a repeated multi-line block back to its first copy", () => {
    const content = `${answer}${linkBlock.repeat(70)}\n\n---\n\n**[Portrait v2: so`;
    const loop = findTrailingRepetitionLoop(content, "Make it softer");
    expect(loop).not.toBeNull();
    expect(content.slice(0, loop?.keepLength)).toBe(`${answer}${linkBlock}`);
    expect(loop?.repeats).toBe(70);
  });

  it("fires within a few repeats, not after dozens", () => {
    const content = `${answer}${linkBlock.repeat(5)}\n`;
    expect(findTrailingRepetitionLoop(content, "")?.repeats).toBe(5);
    expect(
      findTrailingRepetitionLoop(`${answer}${linkBlock.repeat(4)}\n`, ""),
    ).toBeNull();
  });

  it("leaves different lines, tables, code and short blocks alone", () => {
    const distinct = Array.from(
      { length: 12 },
      (_, i) => `**[Portrait ${String(i)}](https://unbottled.ai/files/${String(i)}.png)**`,
    ).join("\n\n");
    expect(findTrailingRepetitionLoop(`${distinct}\n`, "")).toBeNull();
    expect(
      findTrailingRepetitionLoop(`${"| a long cell value | b |\n".repeat(60)}`, ""),
    ).toBeNull();
    expect(
      findTrailingRepetitionLoop(`\`\`\`\n${`${linkLine}\n`.repeat(20)}`, ""),
    ).toBeNull();
    expect(findTrailingRepetitionLoop(`${"Okay then.\n".repeat(5)}`, "")).toBeNull();
  });

  it("collapses a stored block loop so history does not replay it", () => {
    const stored = `${answer}${linkBlock.repeat(70)}\n\nWhich one next?`;
    expect(collapseRepetitionLoops(stored)).toBe(
      `${answer}${linkBlock}\n\nWhich one next?`,
    );
    const fourTimes = `${answer}${linkBlock.repeat(4)}`;
    expect(collapseRepetitionLoops(fourTimes)).toBe(fourTimes);
  });
});

describe("findTrailingRepetitionLoop character run", () => {
  it("cuts a runaway single-character run in reasoning (T-222)", () => {
    const think = "<think>Final layout is set. Writing the builder now. ";
    const content = `${think}${"!".repeat(5000)}`;
    const loop = findTrailingRepetitionLoop(content, "continue");
    expect(loop?.kind).toBe("charRun");
    expect(content.slice(0, loop?.keepLength)).toBe(`${think}!`);
  });

  it("keeps ordinary rules, digits and short runs", () => {
    expect(
      findTrailingRepetitionLoop(`Title\n${"-".repeat(80)}`, "go"),
    ).toBeNull();
    expect(
      findTrailingRepetitionLoop(`dump ${"0".repeat(2000)}`, "go"),
    ).toBeNull();
  });

  it("collapses a stored character run", () => {
    expect(collapseRepetitionLoops(`ok ${"!".repeat(900)} end`)).toBe(
      "ok ! end",
    );
  });
});

describe("trailing unit run", () => {
  it("answers like the backtracking pattern it replaced (prod 5UNrcYvCAyAOhAvx)", () => {
    const pattern = /([\s\S]{3,40}?)\1{9,}$/u;
    let seed = 7;
    const next = (max: number): number => {
      seed = (seed * 48_271) % 2_147_483_647;
      return seed % max;
    };
    const alphabet = ["a", "b", " ", "-", "\n", "é", "😀"];
    const word = (length: number): string =>
      Array.from({ length }, () => alphabet[next(alphabet.length)]).join("");
    const cases = [
      "",
      "-".repeat(600),
      `${"-".repeat(599)}x`,
      `x${" ".repeat(599)}`,
      "Done. ".repeat(100),
      `${"Done. ".repeat(100)}Do`,
    ];
    for (let i = 0; i < 1500; i++) {
      cases.push(
        `${word(next(60))}${word(1 + next(44)).repeat(8 + next(8))}${word(next(3))}`.slice(
          -600,
        ),
      );
    }
    let loops = 0;
    for (const text of cases) {
      const match = pattern.exec(text);
      loops += match ? 1 : 0;
      expect(trailingUnitRun(text)).toEqual(
        match ? { index: match.index, unit: match[1] ?? "" } : null,
      );
    }
    expect(loops).toBeGreaterThan(200);
  });
});
