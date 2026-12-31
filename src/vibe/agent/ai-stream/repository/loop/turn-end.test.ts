import { nextStepCredits, settlementMultiplier, stepCredits, usualOutputTokens } from "../billing/step-price";
import { ApiProvider, calculateCreditCost } from "../../../models/models";
import { expect, it } from "bun:test";

import { ChatModelId, type ChatModelOption, getChatModelById } from "../../models";
import { afterToolStep, beforeNextStep, expectedStepOutputTokens, expectedToolStepOutputTokens, type FinishedStepFacts, type NextStepBudgetFacts, type StepBudget } from "./turn-end";

const going: FinishedStepFacts = {
  aborted: false,
  endLoop: null,
  closedAfterRename: false,
  awaitingConfirmation: false,
  waitingForRemoteResult: false,
  limitAnswerTaken: null,
  renameRepairsDue: false,
  answerStepAvailable: false,
  truncatedTwice: false,
  explicitCap: null,
  stepLimit: { done: 1, limit: 50 },
  creditLimit: { used: 1, limit: 50 },
  drainCheckpoint: false,
};

it("goes on while no limit is near", () => {
  expect(afterToolStep(going)).toEqual({ kind: "continue" });
});

it("gives the last allowed step to the answer, never one step more", () => {
  expect(
    afterToolStep({ ...going, stepLimit: { done: 49, limit: 50 } }),
  ).toEqual({ kind: "answer", limit: "steps" });
  expect(
    afterToolStep({ ...going, stepLimit: { done: 50, limit: 50 } }),
  ).toEqual({ kind: "stop", reason: "turn-step-limit" });
});

it("answers once after the output limit cut the same call twice", () => {
  expect(afterToolStep({ ...going, truncatedTwice: true })).toEqual({
    kind: "answer",
    limit: "truncated-tool-calls",
  });
});

it("stops when the limit's answer step still called tools", () => {
  for (const [limit, reason] of [
    ["steps", "turn-step-limit"],
    ["credits", "turn-credit-limit"],
    ["balance", "balance"],
    ["truncated-tool-calls", "truncated-tool-calls"],
  ] as const) {
    expect(afterToolStep({ ...going, limitAnswerTaken: limit })).toEqual({
      kind: "stop",
      reason,
    });
  }
});

it("stops without a step once tools spent the credit limit", () => {
  expect(
    afterToolStep({ ...going, creditLimit: { used: 50.2, limit: 50 } }),
  ).toEqual({ kind: "stop", reason: "turn-credit-limit" });
});

it("keeps endLoop, confirmations and Stop ahead of every limit", () => {
  const atLimit = { ...going, stepLimit: { done: 49, limit: 50 } };
  expect(afterToolStep({ ...atLimit, aborted: true })).toEqual({
    kind: "stop",
    reason: "aborted",
  });
  expect(afterToolStep({ ...atLimit, endLoop: "stop" })).toEqual({
    kind: "stop",
    reason: "end-loop",
  });
  expect(afterToolStep({ ...atLimit, awaitingConfirmation: true })).toEqual({
    kind: "stop",
    reason: "awaiting-confirmation",
  });
  expect(afterToolStep({ ...atLimit, waitingForRemoteResult: true })).toEqual(
    { kind: "stop", reason: "remote-wait" },
  );
});

it("still answers once after an explicit maxTurns spent on tools", () => {
  const capped = {
    ...going,
    stepLimit: null,
    creditLimit: null,
    explicitCap: { done: 1, cap: 1 },
  };
  for (const endLoop of [null, "owes-answer"] as const) {
    expect(
      afterToolStep({ ...capped, endLoop, answerStepAvailable: true }),
    ).toEqual({ kind: "answer", limit: null });
    expect(afterToolStep({ ...capped, endLoop })).toEqual({
      kind: "stop",
      reason: "max-tool-calls",
    });
  }
});

it("repairs a rejected rename once, then answers or stops", () => {
  expect(
    afterToolStep({
      ...going,
      renameRepairsDue: true,
      answerStepAvailable: true,
    }),
  ).toEqual({ kind: "answer", limit: null });
  expect(afterToolStep({ ...going, renameRepairsDue: true })).toEqual({
    kind: "stop",
    reason: "rename-repairs-exhausted",
  });
});

const budget = (room: number): StepBudget => ({
  room,
  answerNow: 2,
  toolStep: 2,
  answerAfter: 2.5,
});

const roomy: NextStepBudgetFacts = {
  creditLimit: budget(10),
  balance: budget(100),
  answering: false,
};

it("answers in the step whose successor would no longer fit the credit limit", () => {
  expect(beforeNextStep(roomy)).toBeNull();
  expect(beforeNextStep({ ...roomy, creditLimit: budget(4.4) })).toEqual({
    kind: "answer",
    limit: "credits",
  });
  expect(beforeNextStep({ ...roomy, creditLimit: budget(1.9) })).toEqual({
    kind: "stop",
    reason: "turn-credit-limit",
  });
});

it("answers in the last step the balance can pay", () => {
  expect(
    beforeNextStep({ ...roomy, creditLimit: null, balance: budget(4) }),
  ).toEqual({ kind: "answer", limit: "balance" });
});

it("leaves a turn no wallet pays to its credit limit alone", () => {
  // The owner's own instance runs with balance 0 and meters the turn.
  expect(
    beforeNextStep({ ...roomy, creditLimit: budget(10), balance: null }),
  ).toBeNull();
});

it("never lets a granted answer step pass the credit limit", () => {
  expect(
    beforeNextStep({ ...roomy, answering: true, creditLimit: budget(3) }),
  ).toBeNull();
  expect(
    beforeNextStep({ ...roomy, answering: true, creditLimit: budget(1) }),
  ).toEqual({ kind: "stop", reason: "turn-credit-limit" });
});

it("lets a Kimi K3 reply go on after a cheap step (Atlas 2026-12-31: stopped at 16.8 credits before a step of 2)", () => {
  const model = getChatModelById(ChatModelId.KIMI_K3);
  const answer = expectedStepOutputTokens(model, [310]);
  const last = { credits: 1.94, inputTokens: 9_300, outputTokens: 310 };
  const price = (output: number): number =>
    nextStepCredits(model, last, 9_922, output);
  const toolStep = price(expectedToolStepOutputTokens([310]));
  // The dearest of its 27 hosts asked for more than the reply had left.
  expect(stepCredits(model, 9_922, 2_048)).toBeGreaterThan(16.8);
  expect(toolStep).toBeGreaterThan(last.credits);
  expect(
    beforeNextStep({
      creditLimit: null,
      balance: {
        room: 16.8,
        answerNow: price(answer),
        toolStep,
        answerAfter: price(answer),
      },
      answering: false,
    }),
  ).toBeNull();
});

it("follows what the last step cost: a dearer host raises the estimate, nothing passes the worst case", () => {
  const model = getChatModelById(ChatModelId.KIMI_K3);
  const step = (credits: number | null): number =>
    nextStepCredits(
      model,
      { credits, inputTokens: 10_000, outputTokens: 500 },
      11_000,
      2_048,
    );
  const worst = stepCredits(model, 11_000, 2_048);
  expect(step(6)).toBeGreaterThan(step(3));
  expect(step(1_000)).toBe(worst);
  // Not measured: nothing to go by but the worst case.
  expect(step(null)).toBe(worst);
  // Before the first step the listed prices count.
  expect(nextStepCredits(model, null, 11_000, 2_048)).toBeLessThan(worst);
});

it("keeps the cache price of a prompt only where one host has the cache", () => {
  const cachedStep = (model: ChatModelOption): number => {
    const full = nextStepCredits(model, null, 20_000, 0);
    return (
      nextStepCredits(
        model,
        { credits: full / 5, inputTokens: 20_000, outputTokens: 0 },
        20_000,
        0,
      ) / full
    );
  };
  const kimi = getChatModelById(ChatModelId.KIMI_K3);
  const oneHost: ChatModelOption = { ...kimi, apiProvider: ApiProvider.NANO_GPT };
  expect(settlementMultiplier(kimi)).toBeGreaterThan(1);
  expect(cachedStep(kimi)).toBeCloseTo(1, 6);
  expect(cachedStep(oneHost)).toBeCloseTo(0.2, 6);
});

it("asks a flat-priced model for its fee, whatever the last step cost", () => {
  const model: ChatModelOption = {
    ...getChatModelById(ChatModelId.GLM_5_3_UNCENSORED),
    apiProvider: ApiProvider.GAB_AI,
    creditCost: 9,
    inputTokenCost: undefined,
    maxInputTokenCost: undefined,
    outputTokenCost: undefined,
  };
  // With our markup: at the bare provider price a second step seemed payable
  // that was not, and the reply stopped after its tool.
  const fee = calculateCreditCost(model, 90_000, 4_000);
  expect(fee).toBeGreaterThan(9);
  expect(nextStepCredits(model, null, 90_000, 4_000)).toBe(fee);
  expect(
    nextStepCredits(
      model,
      { credits: 0, inputTokens: 1, outputTokens: 1 },
      90_000,
      4_000,
    ),
  ).toBe(fee);
});

it("prices a step from the turn's own largest output", () => {
  const model = getChatModelById(ChatModelId.KIMI_K3);
  const usual = usualOutputTokens(model);
  expect(expectedStepOutputTokens(model, [])).toBe(usual);
  expect(expectedStepOutputTokens(model, [12, usual + 900, 40])).toBe(
    usual + 900,
  );
  expect(stepCredits(model, 10_000, 2_000)).toBeGreaterThan(
    stepCredits(model, 10_000, 1_000),
  );
});

it("starts a Kimi K3 message with 6 credits, tools included (636 starts a week refused at a demand of 10)", () => {
  const model = getChatModelById(ChatModelId.KIMI_K3);
  const answer = expectedStepOutputTokens(model, []);
  const price = (output: number): number =>
    nextStepCredits(model, null, 8_500, output);
  const step = price(answer);
  expect(stepCredits(model, 8_500, answer)).toBeGreaterThan(6);
  expect(step).toBeLessThan(6);
  const facts = (room: number): Parameters<typeof beforeNextStep>[0] => ({
    creditLimit: null,
    balance: {
      room,
      answerNow: step,
      toolStep: price(expectedToolStepOutputTokens([])),
      answerAfter: step,
    },
    answering: false,
  });
  expect(beforeNextStep(facts(6))).toBeNull();
  // Only one step fits: it is the answer.
  expect(beforeNextStep(facts(step))).toEqual({
    kind: "answer",
    limit: "balance",
  });
});
