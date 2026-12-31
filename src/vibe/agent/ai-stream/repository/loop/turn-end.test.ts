import { expect, it } from "bun:test";

import { ChatModelId, getChatModelById } from "../../models";
import { worstCaseInputCredits } from "../billing/input-cost-gate";
import {
  minAffordableOutputTokens,
  worstCaseOutputCredits,
} from "../billing/output-cost-cap";
import {
  afterToolStep,
  beforeNextStep,
  estimatedStepCredits,
  expectedStepOutputTokens,
  type FinishedStepFacts,
  measuredInputShare,
  type NextStepBudgetFacts,
  type StepBudget,
  stepCredits,
} from "./turn-end";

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
  nextStep: 2,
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

it("prices the prompt a cached turn already read at what it was charged", () => {
  // At the uncached worst case a cached turn pauses far below its limit.
  const model = getChatModelById(ChatModelId.KIMI_K3);
  const output = 400;
  const worstStep = stepCredits(model, 20_000, output);
  // The last step read 20k tokens and was charged a fifth of the worst case
  // for them (cache reads), plus its output.
  const charged =
    worstCaseInputCredits(model, 20_000) / 5 +
    worstCaseOutputCredits(model, output, 20_000);
  const share = measuredInputShare(model, {
    credits: charged,
    inputTokens: 20_000,
    outputTokens: output,
  });
  expect(share).toBeCloseTo(0.2, 6);
  // The same prompt again costs what it cost; the 5k new tokens of tool
  // results are priced at the worst case.
  const next = estimatedStepCredits(model, share, 20_000, 25_000, output);
  expect(next).toBeCloseTo(
    charged +
      worstCaseInputCredits(model, 25_000) -
      worstCaseInputCredits(model, 20_000) +
      worstCaseOutputCredits(model, output, 25_000) -
      worstCaseOutputCredits(model, output, 20_000),
    6,
  );
  expect(next).toBeLessThan(stepCredits(model, 25_000, output));
  // Unmeasured: the worst case.
  const unmeasured = measuredInputShare(model, {
    credits: null,
    inputTokens: 20_000,
    outputTokens: output,
  });
  expect(unmeasured).toBe(1);
  expect(
    estimatedStepCredits(model, unmeasured, 20_000, 20_000, output),
  ).toBeCloseTo(worstStep, 6);
});

it("prices a step from the turn's own largest output", () => {
  const model = getChatModelById(ChatModelId.KIMI_K3);
  const floor = minAffordableOutputTokens(model);
  expect(expectedStepOutputTokens(model, [])).toBe(floor);
  expect(expectedStepOutputTokens(model, [12, floor + 900, 40])).toBe(
    floor + 900,
  );
  expect(stepCredits(model, 10_000, 2_000)).toBeGreaterThan(
    stepCredits(model, 10_000, 1_000),
  );
});
