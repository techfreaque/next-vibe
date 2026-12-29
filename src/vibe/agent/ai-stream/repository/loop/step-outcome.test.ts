/** Who pays for a finished step, from protocol facts alone. */

import { describe, expect, it } from "bun:test";

import { ApiProvider, calculateCreditCost } from "../../../models/models";
import { classifyStep, deliveredBy, type FinishedCall } from "./step-outcome";

type Step = Parameters<typeof classifyStep>[0];

const ANSWER: Step = {
  model: { apiProvider: ApiProvider.OPENROUTER, creditCost: calculateCreditCost },
  finishReason: "stop",
  producedOutput: true,
  emptyContinuation: false,
  continuesPaidTurn: false,
  metered: true,
  reportedCostUsd: 0.01,
  failedOver: false,
  native: false,
};
const NOTHING: Step = { ...ANSWER, producedOutput: false };
const on = (
  apiProvider: ApiProvider,
  creditCost: Step["model"]["creditCost"] = ANSWER.model.creditCost,
): Pick<Step, "model"> => ({ model: { apiProvider, creditCost } });

describe("classifyStep", () => {
  const cases: [string, Step, string][] = [
    ["an answer", ANSWER, "billed"],
    ["a cut-at-length answer", { ...ANSWER, finishReason: "length" }, "billed"],
    ["nothing at all", NOTHING, "empty"],
    [
      "nothing visible, but it continued a paid turn",
      { ...NOTHING, continuesPaidTurn: true },
      "billed",
    ],
    [
      "nothing visible and nothing measured in a paid turn",
      { ...NOTHING, continuesPaidTurn: true, metered: false },
      "empty",
    ],
    [
      "tool results answered with nothing",
      { ...NOTHING, emptyContinuation: true, continuesPaidTurn: true },
      "absorbed:empty-after-tools",
    ],
    [
      "a provider error after text",
      { ...ANSWER, finishReason: "error" },
      "absorbed:finish-error",
    ],
    [
      "a NanoGPT refusal, even with output",
      { ...ANSWER, ...on(ApiProvider.NANO_GPT), finishReason: "content-filter" },
      "absorbed:content-filter",
    ],
    [
      "a NanoGPT refusal the next route served",
      {
        ...NOTHING,
        ...on(ApiProvider.NANO_GPT),
        finishReason: "content-filter",
        failedOver: true,
      },
      "empty",
    ],
    [
      "a metered refusal nobody else records",
      {
        ...NOTHING,
        ...on(ApiProvider.AIMLAPI),
        finishReason: "content-filter",
      },
      "absorbed:content-filter",
    ],
    [
      "a Gab refusal it charges us for, even with a refusal text",
      {
        ...NOTHING,
        ...on(ApiProvider.GAB_AI),
        finishReason: "content-filter",
        producedOutput: true,
        reportedCostUsd: 0.002,
      },
      "absorbed:content-filter",
    ],
    [
      "a Gab refusal without a receipt",
      {
        ...NOTHING,
        ...on(ApiProvider.GAB_AI),
        finishReason: "content-filter",
        reportedCostUsd: null,
      },
      "empty",
    ],
    [
      "an empty Venice stop with a receipt",
      { ...NOTHING, ...on(ApiProvider.VENICE_AI) },
      "absorbed:empty-stop",
    ],
    [
      "an empty Venice stop without one",
      { ...NOTHING, ...on(ApiProvider.VENICE_AI), reportedCostUsd: null },
      "empty",
    ],
    [
      "an empty flat-fee UncensoredAI stop",
      { ...NOTHING, ...on(ApiProvider.UNCENSORED_AI, 4) },
      "absorbed:empty-stop",
    ],
    [
      "a native turn's error, settled by its own meter",
      { ...NOTHING, finishReason: "error", native: true },
      "empty",
    ],
  ];
  it.each(cases)("%s", (_name, step, expected) => {
    const outcome = classifyStep(step);
    expect(
      outcome.kind === "absorbed"
        ? `${outcome.kind}:${outcome.cause}`
        : outcome.kind,
    ).toBe(expected);
  });
});

describe("deliveredBy", () => {
  const work: FinishedCall = { kind: "work", succeeded: true };
  const lookup: FinishedCall = { kind: "lookup", succeeded: true };
  const failed: FinishedCall = { kind: "work", succeeded: false };
  it.each([
    ["answer", { answerText: true, mediaCount: 1, calls: [work] }],
    ["media", { answerText: false, mediaCount: 1, calls: [work] }],
    ["work", { answerText: false, mediaCount: 0, calls: [lookup, work] }],
    ["lookup", { answerText: false, mediaCount: 0, calls: [failed, lookup] }],
    ["nothing", { answerText: false, mediaCount: 0, calls: [failed] }],
    ["nothing", { answerText: false, mediaCount: 0, calls: [] }],
  ] as const)("is %s", (delivery, done) => {
    expect(deliveredBy(done)).toBe(delivery);
  });
});
