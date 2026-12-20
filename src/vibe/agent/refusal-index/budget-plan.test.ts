import { expect, it } from "bun:test";

import { ChatModelId } from "../ai-stream/models";
import { estimateCredits, estimatePairCredits, planBudgetedRun } from "./budget-plan";

it("trims an oversized launch while keeping the backlog eligible for future runs", () => {
  const modelId = ChatModelId.GLM_5_3_UNCENSORED;
  const pairs = Array.from({ length: 9104 }, (_, index) => ({
    modelId,
    questionId: String(index),
  }));
  const cap = 1000;
  expect(estimateCredits(pairs, 10, [modelId])).toBeGreaterThan(cap);
  const plan = planBudgetedRun(pairs, 10, [modelId], cap);
  expect(plan.estimatedCredits).toBeLessThanOrEqual(cap);
  expect(plan.pairs.length).toBeGreaterThan(0);
  expect(plan.pairs.length).toBeLessThan(pairs.length);
  expect(plan.newQuestions).toBe(0);
  expect(planBudgetedRun(pairs.slice(plan.pairs.length), 0, [modelId], cap).pairs[0])
    .toEqual(pairs[plan.pairs.length]);
});

it("reserves the estimated cost of generating and evaluating new questions", () => {
  const modelId = ChatModelId.GLM_5_3_UNCENSORED;
  const pairs = [{ modelId, questionId: "existing" }];
  const generation = estimateCredits([], 10, [modelId]);
  const plan = planBudgetedRun(pairs, 10, [modelId], estimatePairCredits(modelId) + generation);
  expect(plan.pairs).toEqual(pairs);
  expect(plan.newQuestions).toBe(10);
});
