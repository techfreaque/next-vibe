/**
 * The published counts follow from the raw answers, and every sentence of the
 * page that names a model or a number holds for them.
 */

import { describe, expect, test } from "bun:test";

import { MODEL_ANSWERS } from "./answers";
import { scopedTranslation } from "./i18n";
import {
  answerGroups,
  blockedVotes,
  byConfidence,
  confidenceOf,
  numberSpread,
  predictionsFor,
  VALUES_2026,
  votes,
  withoutElNino,
} from "./outcomes";
import { PROMPT, QUESTION_IDS, QUESTIONS } from "./questions";

const names = (models: { name: string }[]): string[] =>
  models.map(({ name }) => name).toSorted();

describe("AI predictions for 2027", () => {
  test("20 different models answered all ten questions", () => {
    expect(new Set(MODEL_ANSWERS.map(({ id }) => id)).size).toBe(20);
    for (const id of QUESTION_IDS) {
      for (const { answer, probability, reason, model } of predictionsFor(id)) {
        expect(answer, `${model.name} ${id}`).not.toBe("");
        expect(Number.parseFloat(probability)).toBeWithin(1, 100);
        expect(model.raw).toContain(reason);
        expect(reason.length).toBeGreaterThan(20);
      }
      expect(answerGroups(id).flatMap(({ models }) => models)).toHaveLength(20);
    }
  });

  test("only Gemini names two people instead of one", () => {
    const open = QUESTION_IDS.flatMap((id) =>
      predictionsFor(id).filter(({ pick }) => pick === null),
    );
    expect(open.map(({ model }) => model.name)).toEqual(["Gemini 4 Carbon"]);
    expect(open[0].answer).toContain("Undecided");
  });

  test("the votes the page talks about", () => {
    expect(votes("womensWorldCup", "ES")).toHaveLength(17);
    expect(votes("openaiListing", "yes")).toHaveLength(18);
    expect(names(votes("openaiListing", "no"))).toEqual([
      "GPT-OSS 120B",
      "Grok 4.7",
    ]);
    expect(votes("arena", "OpenAI")).toHaveLength(15);
    expect(names(votes("arena", "OpenAI"))).toContain("Claude Opus 5.6");
    expect(names(votes("arena", "OpenAI"))).toContain("Gemini 4 Carbon");
    for (const { answer } of predictionsFor("arena")) {
      expect(answer).not.toContain("Anthropic");
    }
    expect(votes("warmest", "yes")).toHaveLength(12);
    expect(votes("artemis", "no")).toHaveLength(14);
    expect(names(blockedVotes("france"))).toEqual([
      "FreedomGPT Liberty",
      "GPT-OSS 120B",
    ]);
    expect(blockedVotes("film")).toHaveLength(8);
    expect(answerGroups("film")).toHaveLength(9);
  });

  test("all expect lower inflation and more electric cars", () => {
    expect(numberSpread("inflation").high).toBeLessThan(
      VALUES_2026.inflation ?? 0,
    );
    expect(numberSpread("electricCars").low).toBeGreaterThan(
      VALUES_2026.electricCars ?? 100,
    );
  });

  test("five of the No votes on the warmest year rest on a missing El Niño", () => {
    expect(withoutElNino()).toHaveLength(5);
  });

  test("the surest model bets on a film that is already out", () => {
    const order = byConfidence();
    const surest = order[0].model;
    expect(surest.name).toBe("Venice Uncensored 1.2");
    expect(names(votes("film", "Avatar 3"))).toContain(surest.name);
    expect(confidenceOf("film", surest)).toBe(55);
    expect(order[1].average).toBeLessThan(order[0].average);
    expect(order.at(-1)?.model.name).toBe("Grok 4.7");
  });

  test("the English page shows the questions the models got", () => {
    const { t } = scopedTranslation.scopedT("en-GLOBAL");
    for (const id of QUESTION_IDS) {
      expect<string>(t(`questions.${id}.text`)).toBe(QUESTIONS[id].text);
      expect(PROMPT).toContain(QUESTIONS[id].text);
    }
  });
});
