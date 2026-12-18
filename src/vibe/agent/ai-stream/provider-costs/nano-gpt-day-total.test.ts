import { expect, it, mock } from "bun:test";

import {
  fetchNanoGptDayUsage,
  judgeDayTotal,
  type NanoGptDayUsage,
} from "./nano-gpt-day-total";

const usage: NanoGptDayUsage = {
  byLabel: new Map([["GLM 5.3 Uncensored", { requests: 1501, netCostUsd: 10.13723225 }]]),
  labels: new Map([
    ["z-ai/glm-5.3-uncensored", "GLM 5.3 Uncensored"],
    ["meta/muse-ember-1.1", "Muse Ember 1.1"],
  ]),
};

it("proves unresolved rows unbilled only when the day total is covered", () => {
  expect(judgeDayTotal(usage, "z-ai/glm-5.3-uncensored", 1501, 9)).toEqual({
    kind: "unbilled",
    billableRequests: 1501,
    knownRequests: 1501,
  });
  // A model the day never billed: nothing of it was charged.
  expect(judgeDayTotal(usage, "meta/muse-ember-1.1", 3, 2)).toMatchObject({
    kind: "unbilled",
    billableRequests: 0,
  });
});

it("charges the billed share of the model-day's net cost", () => {
  // Prod 2026-12-17 GLM 5.3 Uncensored: 1,501 billable, 1,497 rows with a
  // receipt or debit, 9 unresolved -> 4 of them billed.
  const verdict = judgeDayTotal(usage, "z-ai/glm-5.3-uncensored", 1497, 9);
  expect(verdict).toMatchObject({ kind: "billed", billedRows: 4 });
  expect(verdict.kind === "billed" && verdict.costPerRowUsd).toBeCloseTo(
    ((10.13723225 / 1501) * 4) / 9,
    7,
  );
  expect(judgeDayTotal(usage, "x/unknown", 0, 1)).toEqual({
    kind: "unknown-model",
    providerModel: "x/unknown",
  });
});

it("reads the day rollup and the model labels", async () => {
  const fetchImpl = mock((input: RequestInfo | URL) =>
    Promise.resolve(
      String(input).includes("/usage?")
        ? Response.json({
            object: "usage",
            byDayModel: [
              { date: "2026-12-17", model: "GLM 5.3 Uncensored", requests: 1501, netCostUsd: 10.1 },
              { date: "2026-12-16", model: "GLM 5.3 Uncensored", requests: 9, netCostUsd: 1 },
            ],
          })
        : Response.json({ data: [{ id: "z-ai/glm-5.3-uncensored", name: "GLM 5.3 Uncensored" }] }),
    ),
  );
  const result = await fetchNanoGptDayUsage("2026-12-17", {
    apiKey: "fixture",
    fetchImpl: Object.assign(fetchImpl, { preconnect: fetch.preconnect }),
  });
  expect(String(fetchImpl.mock.calls[0]?.[0])).toBe(
    "https://api.nano-gpt.com/api/v1/usage?from=2026-12-17&to=2026-12-17&group_by=day,model",
  );
  expect(result.kind).toBe("usage");
  if (result.kind === "usage") {
    expect(result.usage.byLabel.get("GLM 5.3 Uncensored")).toEqual({ requests: 1501, netCostUsd: 10.1 });
    expect(result.usage.labels.get("z-ai/glm-5.3-uncensored")).toBe("GLM 5.3 Uncensored");
  }
  const notReady = await fetchNanoGptDayUsage("2026-12-17", {
    apiKey: "fixture",
    fetchImpl: Object.assign(
      () => Promise.resolve(Response.json({ error: { message: "x" } }, { status: 503 })),
      { preconnect: fetch.preconnect },
    ),
  });
  expect(notReady).toEqual({ kind: "failed", reason: "usage HTTP 503" });
});
