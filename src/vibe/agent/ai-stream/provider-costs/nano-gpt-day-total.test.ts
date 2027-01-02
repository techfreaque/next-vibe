import { expect, it, mock } from "bun:test";

import {
  fetchNanoGptDayUsage,
  judgeDayTotal,
  unclaimedRollupLabels,
  nanoGptCatalogLabel,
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

it("judges a model NanoGPT delisted by the catalog name its rollup still uses", () => {
  // Prod 2026-12-18 9XY6QkACgjyOao39: lyber/ling-3.2-flash-abliterated left
  // /models on 12-17; the 12-14 rollup bills it as our catalog name.
  const label = nanoGptCatalogLabel("lyber/ling-3.2-flash-abliterated");
  expect(label).toEqual({
    label: "Ling 3.2 Flash Uncensored (Lyber)",
    fromProvider: false,
  });
  const delisted: NanoGptDayUsage = {
    byLabel: new Map([
      ["Ling 3.2 Flash Uncensored (Lyber)", { requests: 24, netCostUsd: 0.10684777 }],
      ["GLM 5.3 Uncensored", { requests: 10, netCostUsd: 1 }],
    ]),
    labels: new Map([["z-ai/glm-5.3-uncensored", "GLM 5.3 Uncensored"]]),
  };
  expect(
    judgeDayTotal(delisted, "lyber/ling-3.2-flash-abliterated", 23, 1, label),
  ).toMatchObject({ kind: "billed", billableRequests: 24, billedRows: 1 });
  // A name another listed model claims, or a display name absent from the
  // day, proves nothing.
  for (const other of [
    { label: "GLM 5.3 Uncensored", fromProvider: true },
    { label: "Missing", fromProvider: false },
  ]) {
    expect(judgeDayTotal(delisted, "x/other", 0, 1, other)).toEqual({
      kind: "unknown-model",
      providerModel: "x/other",
    });
  }
});

it("reconciles a delisted route under its provider label when the display name differs", () => {
  const providerModel = "z-ai/glm-5.4-uncensored:free";
  const label = nanoGptCatalogLabel(providerModel);
  expect(label).toEqual({
    label: "GLM 5.4 Uncensored (Free)",
    fromProvider: true,
  });
  const delisted: NanoGptDayUsage = {
    byLabel: new Map([
      ["GLM 5.4 Uncensored (Free)", { requests: 4, netCostUsd: 0 }],
    ]),
    labels: new Map(),
  };
  expect(judgeDayTotal(delisted, providerModel, 4, 3, label)).toEqual({
    kind: "unbilled",
    billableRequests: 4,
    knownRequests: 4,
  });
  // Its own former name absent from a day: NanoGPT billed nothing for it
  // (prod 2026-12-31, 8 requests of a delisted route answered 404).
  expect(judgeDayTotal(usage, providerModel, 0, 3, label)).toMatchObject({
    kind: "unbilled",
    billableRequests: 0,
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

it("names the rollup labels no listed model claims", () => {
  expect(
    unclaimedRollupLabels({
      labels: new Map([["a/listed", "Listed"]]),
      byLabel: new Map([
        ["Listed", { requests: 1, netCostUsd: 0 }],
        ["Gone Model", { requests: 8, netCostUsd: 0.1 }],
      ]),
    }),
  ).toEqual(["Gone Model"]);
});
